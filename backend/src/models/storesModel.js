const pool = require("../config/db");

const searchStores = async ({
  q,
  city_id,
  locality_id,
  neighborhood_id,
  category_id,
  lat,
  lng,
  radius,
  only_featured,
}) => {
  const values = [];
  let distanceSelect = "NULL AS distance_meters";

  if (lat !== undefined && lng !== undefined && !isNaN(lat) && !isNaN(lng)) {
    values.push(Number(lng), Number(lat));
    const lngParam = `$${values.length - 1}`;
    const latParam = `$${values.length}`;
    distanceSelect = `
      ROUND(
        ST_Distance(
          s.geom,
          ST_SetSRID(ST_MakePoint(${lngParam}, ${latParam}), 4326)::geography
        )
      ) AS distance_meters
    `;
  }

  let query = `
    SELECT 
      s.*,
      ${distanceSelect},

      sp.description,

      JSONB_BUILD_OBJECT(
        'phone', sp.phone,
        'whatsapp', sp.whatsapp,
        'whatsapp_url',
          CASE 
            WHEN sp.whatsapp IS NOT NULL
            THEN 'https://wa.me/57' || sp.whatsapp
            ELSE NULL
          END,
        'email', sp.email,
        'website', sp.website
      ) AS contact,

      sp.price_level,
      sp.is_verified,
      (
        COALESCE(sp.is_featured, false)
        AND (sp.featured_until IS NULL OR sp.featured_until > NOW())
      ) AS is_featured,
      sp.plan_id,
      COALESCE(p.is_highlighted_pin, false) AS is_highlighted_pin,
      COALESCE(p.allow_video, false) AS allow_video,
      COALESCE(p.allow_whatsapp_btn, false) AS allow_whatsapp_btn,

      COALESCE(
        img.images,
        '[]'::jsonb
      ) AS images,


      COALESCE(
        hrs.hours,
        '[]'::jsonb
      ) AS hours,


      COALESCE(
        social.social_links,
        '[]'::jsonb
      ) AS social_links,


      c.name AS city_name,

      l.name AS locality_name,

      n.name AS neighborhood_name,

      m.name AS mall_name,


      /*
        CATEGORÍAS

        Todas las categorías de la tienda
        vienen agrupadas en un solo JSON.

        Esto evita duplicar la tienda cuando
        tiene más de una categoría.
      */

      COALESCE(
        categories.categories,
        '[]'::jsonb
      ) AS categories,


      /*
        Compatibilidad con las Store Cards actuales.

        De momento mostramos la primera categoría
        como category_name.

        Más adelante podemos eliminar este campo
        cuando las cards trabajen directamente
        con categories.
      */

      categories.categories->0->>'name'
        AS category_name,


      /*
        SUBCATEGORÍAS
      */

      COALESCE(
        subcategories.subcategories,
        '[]'::jsonb
      ) AS subcategories,


      /*
        TAGS
      */

      ARRAY_AGG(DISTINCT t.name)
        FILTER (
          WHERE t.name IS NOT NULL
        )
        AS tags,


      /*
        CALIFICACIONES
      */

      ROUND(
        r_avg.average_rating,
        1
            ) AS average_rating,


      (
        SELECT sv.video_url
        FROM store_videos sv
        WHERE sv.store_id = s.store_id
      ) AS video_url,


      r_avg.total_ratings


    FROM stores s


    /*
      PERFIL
    */

    LEFT JOIN store_profiles sp
      ON s.store_id = sp.store_id

    LEFT JOIN plans p
      ON sp.plan_id = p.plan_id  


    /*
      IMÁGENES
    */

    LEFT JOIN (
      SELECT
        store_id,

        JSONB_AGG(
          JSONB_BUILD_OBJECT(
            'image_url', image_url,
            'image_type', image_type,
            'is_primary', is_primary
          )
          ORDER BY
            is_primary DESC,
            image_id
        ) AS images

      FROM store_images

      GROUP BY store_id

    ) img
      ON s.store_id = img.store_id


    /*
      HORARIOS
    */

    LEFT JOIN (
      SELECT
        store_id,

        JSONB_AGG(
          JSONB_BUILD_OBJECT(
            'day_of_week', day_of_week,
            'open_time', open_time,
            'close_time', close_time,
            'is_closed', is_closed
          )
          ORDER BY day_of_week
        ) AS hours

      FROM store_hours

      GROUP BY store_id

    ) hrs
      ON s.store_id = hrs.store_id 


    /*
      REDES SOCIALES
    */

    LEFT JOIN (
      SELECT
        store_id,

        JSONB_AGG(
          JSONB_BUILD_OBJECT(
            'platform', platform,
            'url', url
          )
          ORDER BY platform
        ) AS social_links

      FROM store_social_links

      GROUP BY store_id

    ) social
      ON s.store_id = social.store_id


    /*
      CATEGORÍAS

      IMPORTANTE:
      agrupamos todas las categorías por store_id
      para que una tienda aparezca una sola vez.
    */

    LEFT JOIN (
      SELECT
        sc.store_id,

        JSONB_AGG(
          JSONB_BUILD_OBJECT(
            'category_id', c.category_id,
            'name', c.name
          )
          ORDER BY c.name
        ) AS categories

      FROM store_categories sc

      JOIN categories c
        ON sc.category_id = c.category_id

      GROUP BY sc.store_id

    ) categories
      ON s.store_id = categories.store_id


    /*
      SUBCATEGORÍAS
    */

    LEFT JOIN (
      SELECT
        ss.store_id,

        JSONB_AGG(
          JSONB_BUILD_OBJECT(
            'subcategory_id', sub.subcategory_id,
            'name', sub.name
          )
          ORDER BY sub.name
        ) AS subcategories

      FROM store_subcategories ss

      JOIN subcategories sub
        ON ss.subcategory_id = sub.subcategory_id

      GROUP BY ss.store_id

    ) subcategories
      ON s.store_id = subcategories.store_id


    /*
      CIUDAD
    */

    JOIN cities c
      ON s.city_id = c.city_id


    /*
      LOCALIDAD
    */

    JOIN localities l
      ON s.locality_id = l.locality_id


    /*
      BARRIO
    */

    LEFT JOIN neighborhoods n
      ON s.neighborhood_id = n.neighborhood_id
    
    /*
      CENTRO COMERCIAL
    */

    LEFT JOIN malls m
      ON s.mall_id = m.mall_id  


    /*
      TAGS

      Estos JOIN pueden generar varias filas,
      pero al final se agrupan mediante GROUP BY
      y ARRAY_AGG(DISTINCT ...).
    */

    LEFT JOIN store_tags st
      ON s.store_id = st.store_id


    LEFT JOIN tags t
      ON st.tag_id = t.tag_id


    /*
      CALIFICACIONES
    */

    LEFT JOIN (
      SELECT
        store_id,

        AVG(rating) AS average_rating,

        COUNT(*) AS total_ratings

      FROM ratings

      GROUP BY store_id

    ) r_avg
      ON s.store_id = r_avg.store_id


    WHERE 1=1
  `;


  // =========================
  // BÚSQUEDA GLOBAL
  // =========================

  if (q) {

    values.push(`%${q}%`);

    const searchParam =
      `$${values.length}`;


    query += `

      AND (

        /*
          NOMBRE
        */

        s.name ILIKE ${searchParam}


        /*
          DIRECCIÓN Y COMPLEMENTO / REFERENCIA
        */

        OR s.address ILIKE ${searchParam}
        OR s.address_complement ILIKE ${searchParam}


        /*
          CIUDAD
        */

        OR c.name ILIKE ${searchParam}


        /*
          LOCALIDAD
        */

        OR l.name ILIKE ${searchParam}


        /*
          BARRIO
        */

        OR n.name ILIKE ${searchParam}

        OR m.name ILIKE ${searchParam}


        /*
          CATEGORÍAS
        */

        OR EXISTS (
          SELECT 1
          FROM store_categories sc_search

          JOIN categories cat_search
            ON sc_search.category_id =
               cat_search.category_id

          WHERE sc_search.store_id =
                s.store_id

            AND cat_search.name ILIKE ${searchParam}
        )


        /*
          SUBCATEGORÍAS
        */

        OR EXISTS (
          SELECT 1
          FROM store_subcategories ss_search

          JOIN subcategories sub_search
            ON ss_search.subcategory_id =
               sub_search.subcategory_id

          WHERE ss_search.store_id =
                s.store_id

            AND sub_search.name ILIKE ${searchParam}
        )


        /*
          TAGS
        */

        OR EXISTS (
          SELECT 1
          FROM store_tags st_search

          JOIN tags t_search
            ON st_search.tag_id =
               t_search.tag_id

          WHERE st_search.store_id =
                s.store_id

            AND t_search.name ILIKE ${searchParam}
        )

      )

    `;

  }


  // =========================
  // CIUDAD
  // =========================

  if (city_id) {

    values.push(city_id);

    query += `
      AND s.city_id = $${values.length}
    `;

  }


  // =========================
  // LOCALIDAD
  // =========================

  if (locality_id) {

    values.push(locality_id);

    query += `
      AND s.locality_id = $${values.length}
    `;

  }


  // =========================
  // BARRIO
  // =========================

  if (neighborhood_id !== undefined) {

    if (neighborhood_id === null) {

      query += `
        AND s.neighborhood_id IS NULL
      `;

    } else {

      values.push(neighborhood_id);

      query += `
        AND s.neighborhood_id = $${values.length}
      `;

    }

  }


  // =========================
  // CATEGORÍA
  // =========================

  /*
    IMPORTANTE:

    Ya no usamos sc.category_id porque
    eliminamos el JOIN directo con store_categories.

    Usamos EXISTS para filtrar sin duplicar
    establecimientos.
  */

  if (category_id) {

    values.push(category_id);

    query += `

      AND EXISTS (

        SELECT 1

        FROM store_categories sc_filter

        WHERE sc_filter.store_id =
              s.store_id

          AND sc_filter.category_id =
              $${values.length}

      )

    `;

  }


  // =========================
  // RADIO DE CERCANÍA (POSTGIS)
  // =========================
  if (
    lat !== undefined &&
    lng !== undefined &&
    radius !== undefined &&
    !isNaN(lat) &&
    !isNaN(lng) &&
    !isNaN(radius)
  ) {
    values.push(Number(lng), Number(lat), Number(radius));
    const rLng = `$${values.length - 2}`;
    const rLat = `$${values.length - 1}`;
    const rMeters = `$${values.length}`;

    query += `
      AND s.geom IS NOT NULL
      AND ST_DWithin(
        s.geom,
        ST_SetSRID(ST_MakePoint(${rLng}, ${rLat}), 4326)::geography,
        ${rMeters}
      )
    `;
  }

  // =========================
  // SOLO DESTACADOS (SECCIÓN INICIO)
  // =========================
  if (only_featured === "true" || only_featured === true) {
    query += `
      AND sp.is_featured = true
      AND (sp.featured_until IS NULL OR sp.featured_until > NOW())
    `;
  }


  // =========================
  // AGRUPACIÓN
  // =========================

  query += `
    GROUP BY
      s.store_id,
      c.name,
      l.name,
      n.name,
      m.name,
      sp.description,
      sp.phone,
      sp.whatsapp,
      sp.email,
      sp.website,
      sp.price_level,
      sp.is_verified,
      sp.is_featured,
      sp.featured_until,
      sp.plan_id,
      p.is_highlighted_pin,
      p.allow_video,
      p.allow_whatsapp_btn,
      img.images,
      hrs.hours,
      social.social_links,
      categories.categories,
      subcategories.subcategories,
      r_avg.average_rating,
      r_avg.total_ratings

    ORDER BY
      ${lat !== undefined && lng !== undefined ? "distance_meters ASC NULLS LAST," : ""}
      s.name ASC
  `;


  const result =
    await pool.query(
      query,
      values
    );


  return result.rows;

};


const getStoreById = async (store_id) => {


  const query = `

SELECT

s.*,


sp.description,
sp.phone,
sp.whatsapp,
sp.email,
sp.website,
sp.price_level,
sp.is_verified,
sp.is_featured,
COALESCE(sp.plan_id, 1) AS plan_id,
COALESCE(p.name, 'Básico (Gratis)') AS plan_name,
sp.plan_expires_at,
COALESCE(sp.views_count, 0) AS views_count,
COALESCE(sp.whatsapp_clicks, 0) AS whatsapp_clicks,
(SELECT COUNT(*)::int FROM favorites f WHERE f.store_id = s.store_id) AS favorites_count,


COALESCE(
  img.images,
  '[]'::jsonb
) AS images,


COALESCE(
  hrs.hours,
  '[]'::json
) AS hours,


COALESCE(
  social.social_links,
  '[]'::json
) AS social_links,


c.name AS city_name,

l.name AS locality_name,

n.name AS neighborhood_name,

m.name AS mall_name,


COALESCE(
  cats.categories,
  '[]'::jsonb
) AS categories,

cats.primary_category_name AS category_name,


COALESCE(
  subs.subcategories,
  '[]'::jsonb
) AS subcategories,

subs.primary_subcategory_name AS subcategory_name,


COALESCE(
  tags.tags,
  '{}'
) AS tags,


(
  SELECT sv.video_url
  FROM store_videos sv
  WHERE sv.store_id = s.store_id
) AS video_url,


r_avg.average_rating,

r_avg.total_ratings


FROM stores s



LEFT JOIN store_profiles sp
ON s.store_id = sp.store_id

LEFT JOIN plans p
ON sp.plan_id = p.plan_id



LEFT JOIN (

SELECT

store_id,

JSONB_AGG(

JSONB_BUILD_OBJECT(

'image_id',
image_id,

'image_url',
image_url,

'image_type',
image_type,

'is_primary',
is_primary

)

ORDER BY
is_primary DESC,
image_id

) images


FROM store_images

GROUP BY store_id


) img

ON s.store_id = img.store_id




LEFT JOIN (

SELECT

store_id,


JSON_AGG(

JSON_BUILD_OBJECT(

'day_of_week',
day_of_week,

'open_time',
open_time,

'close_time',
close_time,

'is_closed',
is_closed

)

ORDER BY day_of_week

) hours


FROM store_hours

GROUP BY store_id


) hrs

ON s.store_id = hrs.store_id




LEFT JOIN (

SELECT

store_id,


JSON_AGG(

JSON_BUILD_OBJECT(

'platform',
platform,

'url',
url

)

) social_links


FROM store_social_links

GROUP BY store_id


) social

ON s.store_id = social.store_id




JOIN cities c
ON s.city_id=c.city_id


JOIN localities l
ON s.locality_id=l.locality_id


LEFT JOIN neighborhoods n
ON s.neighborhood_id=n.neighborhood_id

LEFT JOIN malls m
ON s.mall_id = m.mall_id


LEFT JOIN (

  SELECT
    sc.store_id,
    MIN(cat.name) AS primary_category_name,
    JSONB_AGG(
      DISTINCT JSONB_BUILD_OBJECT(
        'category_id', cat.category_id,
        'name', cat.name
      )
    ) AS categories
  FROM store_categories sc
  INNER JOIN categories cat
    ON sc.category_id = cat.category_id
  GROUP BY sc.store_id

) cats
ON s.store_id = cats.store_id


LEFT JOIN (

  SELECT
    ss.store_id,
    MIN(sub.name) AS primary_subcategory_name,
    JSONB_AGG(
      DISTINCT JSONB_BUILD_OBJECT(
        'subcategory_id', sub.subcategory_id,
        'category_id', sub.category_id,
        'name', sub.name
      )
    ) AS subcategories
  FROM store_subcategories ss
  INNER JOIN subcategories sub
    ON ss.subcategory_id = sub.subcategory_id
  GROUP BY ss.store_id

) subs
ON s.store_id = subs.store_id



LEFT JOIN store_tags st
ON s.store_id=st.store_id


LEFT JOIN tags t
ON st.tag_id=t.tag_id



LEFT JOIN (

SELECT

store_id,

ROUND(
AVG(rating),
1
) average_rating,


COUNT(*) total_ratings


FROM ratings

GROUP BY store_id


) r_avg

ON s.store_id=r_avg.store_id

LEFT JOIN (

  SELECT

  st.store_id,

  ARRAY_AGG(DISTINCT t.name)
  FILTER(
    WHERE t.name IS NOT NULL
  ) AS tags


  FROM store_tags st

  JOIN tags t
  ON st.tag_id=t.tag_id

  GROUP BY st.store_id

) tags

ON s.store_id = tags.store_id

WHERE s.store_id=$1




`;


  const result =
    await pool.query(
      query,
      [store_id]
    );


  return result.rows[0];

};


const getStoreBySlug = async (slug) => {


  const query = `

SELECT *

FROM stores

WHERE slug = $1

`;


  const result = await pool.query(
    query,
    [slug]
  );


  return result.rows[0];

};


// Expresión SQL que normaliza texto: sin tildes, minúsculas,
// y solo letras y números.
const normSql = (value) => `
  regexp_replace(
    lower(
      translate(
        ${value},
        'ÁÀÄÂÉÈËÊÍÌÏÎÓÒÖÔÚÙÜÛÑáàäâéèëêíìïîóòöôúùüûñ',
        'AAAAEEEEIIIIOOOOUUUUNaaaaeeeeiiiioooouuuun'
      )
    ),
    '[^a-z0-9]', '', 'g'
  )
`;


// Devuelve un establecimiento que ya exista con el mismo nombre
// en la misma ciudad y en la misma dirección o a menos de ~55 m.
// excludeStoreId sirve para ignorar el propio local al editar.
const findDuplicateStore = async ({
  name,
  address,
  city_id,
  latitude,
  longitude,
  excludeStoreId = null,
}) => {

  const result = await pool.query(
    `
      SELECT s.store_id, s.name
      FROM stores s
      WHERE s.city_id = $1
        AND ($4::int IS NULL OR s.store_id <> $4::int)
        AND ${normSql("s.name")} = ${normSql("$2::text")}
        AND (
          (
            ${normSql("$3::text")} <> ''
            AND ${normSql("s.address")} = ${normSql("$3::text")}
          )
          OR (
            $5::numeric IS NOT NULL
            AND $6::numeric IS NOT NULL
            AND s.latitude IS NOT NULL
            AND s.longitude IS NOT NULL
            AND ABS(s.latitude - $5::numeric) < 0.0005
            AND ABS(s.longitude - $6::numeric) < 0.0005
          )
        )
      LIMIT 1;
    `,
    [
      city_id,
      name,
      address || null,
      excludeStoreId,
      latitude,
      longitude,
    ]
  );

  return result.rows[0] || null;

};


// Devuelve un slug que no exista: "nombre", "nombre-2", "nombre-3"...
// Los slugs solo contienen a-z, 0-9 y "-", así que el LIKE es seguro.
const findAvailableSlug = async (client, baseSlug) => {

  const result = await client.query(
    `
      SELECT slug
      FROM stores
      WHERE slug = $1
         OR slug LIKE $2;
    `,
    [baseSlug, `${baseSlug}-%`]
  );

  const taken = new Set(
    result.rows.map((row) => row.slug)
  );

  if (!taken.has(baseSlug)) {
    return baseSlug;
  }

  let number = 2;

  while (taken.has(`${baseSlug}-${number}`)) {
    number++;
  }

  return `${baseSlug}-${number}`;

};


const createStore = async (data) => {
  const client = await pool.connect();

  try {

    await client.query("BEGIN");


    // =========================
    // CREAR STORES
    // =========================

    const uniqueSlug = await findAvailableSlug(
      client,
      data.slug
    );

    const storeResult = await client.query(
      `
        INSERT INTO stores (
          name,
          address,
          address_complement,
          city_id,
          locality_id,
          neighborhood_id,
          latitude,
          longitude,
          slug
        )

        VALUES (
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          $7,
          $8,
          $9
        )

        RETURNING
          store_id,
          uuid,
          slug;
      `,
      [
        data.name,
        data.address || null,
        data.address_complement || null,
        data.city_id,
        data.locality_id,
        data.neighborhood_id || null,
        data.latitude || null,
        data.longitude || null,
        uniqueSlug,
      ]
    );


    const store =
      storeResult.rows[0];


    // =========================
    // CREAR STORE PROFILE
    // =========================

    await client.query(
      `
        INSERT INTO store_profiles (
          store_id,
          description,
          phone,
          whatsapp,
          email,
          website
        )

        VALUES (
          $1,
          $2,
          $3,
          $4,
          $5,
          $6
        );
      `,
      [
        store.store_id,
        data.description || null,
        data.phone || null,
        data.whatsapp || null,
        data.email || null,
        data.website || null,
      ]
    );

    if (data.instagram) {
      await client.query(
        `
          INSERT INTO store_social_links (
            store_id,
            platform,
            url
          )
          VALUES ($1, 'instagram', $2);
        `,
        [store.store_id, data.instagram]
      );
    }


    // =========================
    // PROPIETARIO (OWNER)
    // =========================

    await client.query(
      `
        INSERT INTO store_users (
          store_id,
          user_id,
          role
        )

        VALUES (
          $1,
          $2,
          $3
        );
      `,
      [
        store.store_id,
        data.owner_user_id,
        "owner",
      ]
    );

    // =========================
    // CATEGORÍAS
    // =========================

    if (
      Array.isArray(data.categories) &&
      data.categories.length > 0
    ) {

      for (const category_id of data.categories) {

        await client.query(
          `
        INSERT INTO store_categories (
          store_id,
          category_id
        )

        VALUES ($1, $2);
      `,
          [
            store.store_id,
            category_id,
          ]
        );

      }

    }


    // =========================
    // SUBCATEGORÍAS
    // =========================

    if (
      Array.isArray(data.subcategories) &&
      data.subcategories.length > 0
    ) {

      for (
        const subcategory_id
        of data.subcategories
      ) {

        await client.query(
          `
        INSERT INTO store_subcategories (
          store_id,
          subcategory_id
        )

        VALUES ($1, $2);
      `,
          [
            store.store_id,
            subcategory_id,
          ]
        );

      }

    }

    // =========================
    // TAGS
    // =========================

    if (
      Array.isArray(data.tags) &&
      data.tags.length > 0
    ) {

      for (const tag_id of data.tags) {

        await client.query(
          `
        INSERT INTO store_tags (
          store_id,
          tag_id
        )

        VALUES ($1, $2);
      `,
          [
            store.store_id,
            tag_id,
          ]
        );

      }

    }


    console.log(
      "🕒 CREATE STORE HOURS:",
      data.hours
    );



    // =========================
    // HORARIOS
    // =========================

    if (
      Array.isArray(data.hours) &&
      data.hours.length > 0
    ) {

      for (const hour of data.hours) {

        await client.query(
          `
      INSERT INTO store_hours (
        store_id,
        day_of_week,
        open_time,
        close_time,
        is_closed
      )

      VALUES (
        $1,
        $2,
        $3,
        $4,
        $5
      );
    `,
          [
            store.store_id,
            hour.day_id,
            hour.enabled
              ? hour.open
              : null,
            hour.enabled
              ? hour.close
              : null,
            !hour.enabled,
          ]
        );

      }

    }

    // =========================
    // IMAGEN DE PORTADA
    // =========================

    if (data.coverImage) {

      await client.query(
        `
      INSERT INTO store_images (
        store_id,
        image_url,
        image_type,
        is_primary
      )

      VALUES (
        $1,
        $2,
        $3,
        $4
      );
    `,
        [
          store.store_id,
          `/uploads/${data.coverImage.filename}`,
          "cover",
          true,
        ]
      );

    }


    // =========================
    // GALERÍA
    // =========================

    if (
      Array.isArray(data.galleryImages) &&
      data.galleryImages.length > 0
    ) {

      for (
        const image
        of data.galleryImages
      ) {

        await client.query(
          `
        INSERT INTO store_images (
          store_id,
          image_url,
          image_type,
          is_primary
        )

        VALUES (
          $1,
          $2,
          $3,
          $4
        );
      `,
          [
            store.store_id,
            `/uploads/${image.filename}`,
            "gallery",
            false,
          ]
        );

      }

    }

    // =========================
    // CONFIRMAR
    // =========================

    await client.query("COMMIT");


    return store;


  } catch (error) {

    await client.query("ROLLBACK");

    throw error;


  } finally {

    client.release();

  }
};

const getStoresByUser = async (user_id) => {

  const query = `

    SELECT

      s.store_id,
      s.name,
      s.address,
      s.slug,

      su.role,

      COALESCE(sp.is_verified, false) AS is_verified,
      COALESCE(sp.is_featured, false) AS is_featured,
      COALESCE(sp.plan_id, 1) AS plan_id,
      COALESCE(p.name, 'Básico (Gratis)') AS plan_name,
      sp.plan_expires_at,

      c.name AS city_name,

      l.name AS locality_name,

      (
        SELECT image_url
        FROM store_images
        WHERE store_id = s.store_id
          AND is_primary = true
        LIMIT 1
      ) AS cover_image

        FROM store_users su

    JOIN stores s
      ON su.store_id = s.store_id

    LEFT JOIN store_profiles sp
      ON sp.store_id = s.store_id

    LEFT JOIN plans p
      ON sp.plan_id = p.plan_id

    JOIN cities c
      ON s.city_id = c.city_id

    JOIN localities l
      ON s.locality_id = l.locality_id

    WHERE su.user_id = $1

    ORDER BY s.name

  `;

  const result = await pool.query(
    query,
    [user_id]
  );

  return result.rows;

};


const getUserRoleInStore = async (store_id, user_id) => {

  const query = `

    SELECT role
    FROM store_users
    WHERE store_id = $1
      AND user_id = $2

  `;

  const result = await pool.query(
    query,
    [store_id, user_id]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0].role;

};


const updateStoreBasicInfo = async (store_id, data) => {
  const client = await pool.connect();

  try {

    await client.query("BEGIN");

    await client.query(
      `
        UPDATE stores
        SET
          name = $1,
          address = $2,
          address_complement = $3
        WHERE store_id = $4;
      `,
      [
        data.name,
        data.address || null,
        data.address_complement || null,
        store_id,
      ]
    );

    await client.query(
      `
        UPDATE store_profiles
        SET
          description = $1,
          phone = $2,
          whatsapp = $3,
          email = $4,
          website = $5
        WHERE store_id = $6;
      `,
      [
        data.description || null,
        data.phone || null,
        data.whatsapp || null,
        data.email || null,
        data.website || null,
        store_id,
      ]
    );

    await client.query("COMMIT");

    return true;

  } catch (error) {

    await client.query("ROLLBACK");

    throw error;

  } finally {

    client.release();

  }
};

const replaceStoreHours = async (store_id, hours) => {
  const client = await pool.connect();

  try {

    await client.query("BEGIN");

    await client.query(
      `
        DELETE FROM store_hours
        WHERE store_id = $1;
      `,
      [store_id]
    );

    if (Array.isArray(hours) && hours.length > 0) {

      for (const hour of hours) {

        await client.query(
          `
            INSERT INTO store_hours (
              store_id,
              day_of_week,
              open_time,
              close_time,
              is_closed
            )

            VALUES (
              $1,
              $2,
              $3,
              $4,
              $5
            );
          `,
          [
            store_id,
            hour.day_id,
            hour.enabled ? hour.open : null,
            hour.enabled ? hour.close : null,
            !hour.enabled,
          ]
        );

      }

    }

    await client.query("COMMIT");

    return true;

  } catch (error) {

    await client.query("ROLLBACK");

    throw error;

  } finally {

    client.release();

  }
};

//EDITAR IMAGENES DE LA TIENDA
const replaceStoreCoverImage = async (store_id, coverImage) => {
  const client = await pool.connect();

  try {

    await client.query("BEGIN");

    const oldCoverResult = await client.query(
      `
        SELECT image_url
        FROM store_images
        WHERE store_id = $1
          AND image_type = 'cover';
      `,
      [store_id]
    );

    await client.query(
      `
        DELETE FROM store_images
        WHERE store_id = $1
          AND image_type = 'cover';
      `,
      [store_id]
    );

    await client.query(
      `
        INSERT INTO store_images (
          store_id,
          image_url,
          image_type,
          is_primary
        )

        VALUES (
          $1,
          $2,
          'cover',
          true
        );
      `,
      [
        store_id,
        `/uploads/${coverImage.filename}`,
      ]
    );

    await client.query("COMMIT");

    return oldCoverResult.rows[0]
      ? oldCoverResult.rows[0].image_url
      : null;

  } catch (error) {

    await client.query("ROLLBACK");

    throw error;

  } finally {

    client.release();

  }
};


const getGalleryImagesCount = async (store_id) => {

  const result = await pool.query(
    `
      SELECT COUNT(*)::int AS count
      FROM store_images
      WHERE store_id = $1
        AND image_type = 'gallery';
    `,
    [store_id]
  );

  return result.rows[0].count;

};


const addGalleryImages = async (store_id, images) => {
  const client = await pool.connect();

  try {

    await client.query("BEGIN");

    for (const image of images) {

      await client.query(
        `
          INSERT INTO store_images (
            store_id,
            image_url,
            image_type,
            is_primary
          )

          VALUES (
            $1,
            $2,
            'gallery',
            false
          );
        `,
        [
          store_id,
          `/uploads/${image.filename}`,
        ]
      );

    }

    await client.query("COMMIT");

    return true;

  } catch (error) {

    await client.query("ROLLBACK");

    throw error;

  } finally {

    client.release();

  }
};


const getImageById = async (image_id) => {

  const result = await pool.query(
    `
      SELECT
        image_id,
        store_id,
        image_url,
        image_type
      FROM store_images
      WHERE image_id = $1;
    `,
    [image_id]
  );

  return result.rows[0] || null;

};


const deleteStoreImageById = async (image_id) => {

  const result = await pool.query(
    `
      DELETE FROM store_images
      WHERE image_id = $1
      RETURNING image_url;
    `,
    [image_id]
  );

  return result.rows[0]
    ? result.rows[0].image_url
    : null;

};

//EDITAR REDES SOCIALES DE LA TIENDA
const replaceStoreSocialLinks = async (store_id, socialLinks) => {
  const client = await pool.connect();

  try {

    await client.query("BEGIN");

    await client.query(
      `
        DELETE FROM store_social_links
        WHERE store_id = $1;
      `,
      [store_id]
    );

    if (
      Array.isArray(socialLinks) &&
      socialLinks.length > 0
    ) {

      for (const link of socialLinks) {

        if (!link.platform || !link.url) {
          continue;
        }

        await client.query(
          `
            INSERT INTO store_social_links (
              store_id,
              platform,
              url
            )

            VALUES (
              $1,
              $2,
              $3
            );
          `,
          [
            store_id,
            link.platform,
            link.url,
          ]
        );

      }

    }

    await client.query("COMMIT");

    return true;

  } catch (error) {

    await client.query("ROLLBACK");

    throw error;

  } finally {

    client.release();

  }
};

//GESTION DE ROLES DE USUARIOS EN LA TIENDA
const getStoreUsers = async (store_id) => {

  const result = await pool.query(
    `
      SELECT
        u.user_id,
        u.name,
        u.email,
        su.role,
        su.created_at
      FROM store_users su
      JOIN users u
        ON su.user_id = u.user_id
      WHERE su.store_id = $1
      ORDER BY
        CASE su.role
          WHEN 'owner' THEN 1
          WHEN 'manager' THEN 2
          WHEN 'editor' THEN 3
        END,
        u.name;
    `,
    [store_id]
  );

  return result.rows;

};


const addStoreUser = async (store_id, user_id, role) => {

  await pool.query(
    `
      INSERT INTO store_users (
        store_id,
        user_id,
        role
      )

      VALUES (
        $1,
        $2,
        $3
      );
    `,
    [store_id, user_id, role]
  );

};


const updateStoreUserRole = async (store_id, user_id, role) => {

  const result = await pool.query(
    `
      UPDATE store_users
      SET role = $1
      WHERE store_id = $2
        AND user_id = $3
      RETURNING *;
    `,
    [role, store_id, user_id]
  );

  return result.rows[0] || null;

};


const removeStoreUser = async (store_id, user_id) => {

  const result = await pool.query(
    `
      DELETE FROM store_users
      WHERE store_id = $1
        AND user_id = $2
      RETURNING *;
    `,
    [store_id, user_id]
  );

  return result.rows[0] || null;

};

const getStoreTagIds = async (store_id) => {

  const result = await pool.query(
    `
      SELECT tag_id
      FROM store_tags
      WHERE store_id = $1;
    `,
    [store_id]
  );

  return result.rows.map((row) => row.tag_id);

};


const replaceStoreTags = async (store_id, tagIds) => {
  const client = await pool.connect();

  try {

    await client.query("BEGIN");

    await client.query(
      `
        DELETE FROM store_tags
        WHERE store_id = $1;
      `,
      [store_id]
    );

    if (Array.isArray(tagIds) && tagIds.length > 0) {

      for (const tag_id of tagIds) {

        await client.query(
          `
            INSERT INTO store_tags (
              store_id,
              tag_id
            )

            VALUES (
              $1,
              $2
            );
          `,
          [store_id, tag_id]
        );

      }

    }

    await client.query("COMMIT");

    return true;

  } catch (error) {

    await client.query("ROLLBACK");

    throw error;

  } finally {

    client.release();

  }
};

const isStoreVerified = async (store_id) => {

  const result = await pool.query(
    `
      SELECT is_verified
      FROM store_profiles
      WHERE store_id = $1;
    `,
    [store_id]
  );

  return result.rows[0]?.is_verified === true;

};

// Guarda el video de la tienda (reemplaza el anterior, si existe).
// Devuelve la ruta del video anterior para poder borrar su archivo.
const replaceStoreVideo = async (store_id, video_url) => {

  const result = await pool.query(
    `
      WITH old AS (
        SELECT video_url
        FROM store_videos
        WHERE store_id = $1
      ),
      saved AS (
        INSERT INTO store_videos (store_id, video_url)
        VALUES ($1, $2)
        ON CONFLICT (store_id)
        DO UPDATE SET
          video_url = EXCLUDED.video_url,
          created_at = CURRENT_TIMESTAMP
        RETURNING video_url
      )
      SELECT
        (SELECT video_url FROM old) AS old_url,
        (SELECT video_url FROM saved) AS new_url;
    `,
    [store_id, video_url]
  );

  return result.rows[0].old_url;

};


// Borra el video. Devuelve su ruta, o null si no tenía.
const deleteStoreVideo = async (store_id) => {

  const result = await pool.query(
    `
      DELETE FROM store_videos
      WHERE store_id = $1
      RETURNING video_url;
    `,
    [store_id]
  );

  return result.rows[0]
    ? result.rows[0].video_url
    : null;

};

const incrementStoreViews = async (store_id) => {
  await pool.query(
    `
      UPDATE store_profiles
      SET views_count = COALESCE(views_count, 0) + 1
      WHERE store_id = $1;
    `,
    [store_id]
  );
};

const incrementWhatsappClicks = async (store_id) => {
  const result = await pool.query(
    `
      UPDATE store_profiles
      SET whatsapp_clicks = COALESCE(whatsapp_clicks, 0) + 1
      WHERE store_id = $1
      RETURNING whatsapp_clicks;
    `,
    [store_id]
  );
  return result.rows[0] || null;
};

const getStorePaymentsHistory = async (store_id) => {
  const result = await pool.query(
    `
      SELECT
        sp.payment_id,
        sp.plan_id,
        COALESCE(p.name, 'Plan SKODI') AS plan_name,
        sp.amount,
        sp.payment_method,
        sp.transaction_ref,
        sp.status,
        sp.notes,
        sp.created_at
      FROM store_payments sp
      LEFT JOIN plans p ON sp.plan_id = p.plan_id
      WHERE sp.store_id = $1
      ORDER BY sp.created_at DESC;
    `,
    [store_id]
  );
  return result.rows;
};

const getStoreCategoryAssignments = async (store_id) => {
  const [catsRes, subsRes] = await Promise.all([
    pool.query(
      `
        SELECT category_id
        FROM store_categories
        WHERE store_id = $1
        ORDER BY category_id;
      `,
      [store_id]
    ),
    pool.query(
      `
        SELECT subcategory_id
        FROM store_subcategories
        WHERE store_id = $1
        ORDER BY subcategory_id;
      `,
      [store_id]
    ),
  ]);

  return {
    category_ids: catsRes.rows.map((r) => Number(r.category_id)),
    subcategory_ids: subsRes.rows.map((r) => Number(r.subcategory_id)),
  };
};

const replaceStoreCategoriesAndSubcategories = async (
  store_id,
  categoryIds,
  subcategoryIds
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      `
        DELETE FROM store_subcategories
        WHERE store_id = $1;
      `,
      [store_id]
    );

    await client.query(
      `
        DELETE FROM store_categories
        WHERE store_id = $1;
      `,
      [store_id]
    );

    const uniqueCategoryIds = [
      ...new Set((categoryIds || []).map(Number).filter(Number.isFinite)),
    ];

    for (const category_id of uniqueCategoryIds) {
      await client.query(
        `
          INSERT INTO store_categories (
            store_id,
            category_id
          )
          VALUES ($1, $2);
        `,
        [store_id, category_id]
      );
    }

    const uniqueSubcategoryIds = [
      ...new Set((subcategoryIds || []).map(Number).filter(Number.isFinite)),
    ];

    if (uniqueSubcategoryIds.length > 0 && uniqueCategoryIds.length > 0) {
      // Solo insertar subcategorías que realmente pertenezcan a las categorías seleccionadas
      const validSubsRes = await client.query(
        `
          SELECT subcategory_id
          FROM subcategories
          WHERE subcategory_id = ANY($1::int[])
            AND category_id = ANY($2::int[]);
        `,
        [uniqueSubcategoryIds, uniqueCategoryIds]
      );

      for (const row of validSubsRes.rows) {
        await client.query(
          `
            INSERT INTO store_subcategories (
              store_id,
              subcategory_id
            )
            VALUES ($1, $2);
          `,
          [store_id, row.subcategory_id]
        );
      }
    }

    await client.query("COMMIT");
    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  searchStores,
  getStoreById,
  getStoreBySlug,
  createStore,
  getStoresByUser,
  getUserRoleInStore,
  updateStoreBasicInfo,
  replaceStoreHours,
  replaceStoreCoverImage,
  getGalleryImagesCount,
  addGalleryImages,
  getImageById,
  deleteStoreImageById,
  replaceStoreSocialLinks,
  getStoreUsers,
  addStoreUser,
  updateStoreUserRole,
  removeStoreUser,
  getStoreTagIds,
  replaceStoreTags,
  getStoreCategoryAssignments,
  replaceStoreCategoriesAndSubcategories,
  isStoreVerified,
  replaceStoreVideo,
  deleteStoreVideo,
  findDuplicateStore,
  incrementStoreViews,
  incrementWhatsappClicks,
  getStorePaymentsHistory,
};