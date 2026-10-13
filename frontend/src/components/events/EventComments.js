import {
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
  ScrollView,
} from "react-native";

import * as ImagePicker from "expo-image-picker";

import { Ionicons } from "@expo/vector-icons";

import {
  getEventComments,
  createEventComment,
  deleteEventComment,
} from "../../services/eventsService";

import API_URL from "../../config/api";

import CommentVideoPlayer from "./CommentMediaPlayer";

const MAX_COMMENT_MEDIA = 3;

const ACCENT_COLOR = "#7C3AED";

export default function EventComments({
  eventId,
  userToken,
  currentUserId,
  canModerate = false,
}) {

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [posting, setPosting] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState([]);

  const loadComments = useCallback(async () => {

    try {

      setLoading(true);

      const data = await getEventComments(eventId);

      setComments(data);

    } catch (error) {

      console.log("ERROR LOAD EVENT COMMENTS:", error);

    } finally {

      setLoading(false);

    }

  }, [eventId]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  async function handlePickMedia() {

    const remaining = MAX_COMMENT_MEDIA - selectedMedia.length;

    if (remaining <= 0) {

      Alert.alert(
        "Límite alcanzado",
        `Puedes adjuntar hasta ${MAX_COMMENT_MEDIA} archivos por comentario.`
      );

      return;

    }

    const { status } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {

      Alert.alert(
        "Permiso requerido",
        "Necesitamos acceso a tus fotos y videos."
      );

      return;

    }

    const result =
      await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images", "videos"],
        allowsMultipleSelection: true,
        selectionLimit: remaining,
        quality: 0.8,
        videoMaxDuration: 30,
      });

    if (result.canceled || !result.assets) {
      return;
    }

    const newItems = result.assets.map((asset) => {

      const isVideo = asset.type === "video";

      return {
        uri: asset.uri,
        name: isVideo ? `video-${Date.now()}.mp4` : `photo-${Date.now()}.jpg`,
        type: isVideo ? "video/mp4" : "image/jpeg",
        isVideo,
      };

    });

    setSelectedMedia((prev) => [...prev, ...newItems]);

  }

  function removeSelectedMedia(index) {

    setSelectedMedia((prev) =>
      prev.filter((_, itemIndex) => itemIndex !== index)
    );

  }

  async function handlePost() {

    if (!commentText.trim()) {
      return;
    }

    try {

      setPosting(true);

      await createEventComment(
        userToken,
        eventId,
        commentText.trim(),
        selectedMedia
      );

      setCommentText("");

      setSelectedMedia([]);

      await loadComments();

    } catch (error) {

      console.log("ERROR POST EVENT COMMENT:", error);

      Alert.alert(
        "Error",
        error.message || "No fue posible publicar el comentario."
      );

    } finally {

      setPosting(false);

    }

  }

  function handleDelete(comment) {

    Alert.alert(
      "Eliminar comentario",
      "¿Seguro que deseas eliminar este comentario?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => removeComment(comment),
        },
      ]
    );

  }

  async function removeComment(comment) {

    try {

      await deleteEventComment(
        userToken,
        eventId,
        comment.comment_id
      );

      await loadComments();

    } catch (error) {

      console.log("ERROR DELETE EVENT COMMENT:", error);

      Alert.alert(
        "Error",
        error.message || "No fue posible eliminar el comentario."
      );

    }

  }

  return (

    <View style={styles.container}>

      <Text style={styles.title}>
        Comentarios
      </Text>

      {userToken && (

        <View style={styles.composer}>

          {selectedMedia.length > 0 && (

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.previewScroll}
            >

              {selectedMedia.map((item, index) => (

                <View
                  key={`${item.uri}-${index}`}
                  style={styles.previewItem}
                >

                  {item.isVideo ? (

                    <View style={styles.previewVideoPlaceholder}>

                      <Ionicons
                        name="videocam"
                        size={24}
                        color="#FFFFFF"
                      />

                    </View>

                  ) : (

                    <Image
                      source={{ uri: item.uri }}
                      style={styles.previewImage}
                    />

                  )}

                  <TouchableOpacity
                    style={styles.previewRemoveButton}
                    onPress={() => removeSelectedMedia(index)}
                  >

                    <Text style={styles.previewRemoveText}>×</Text>

                  </TouchableOpacity>

                </View>

              ))}

            </ScrollView>

          )}

          <View style={styles.inputRow}>

            <TouchableOpacity
              style={styles.attachButton}
              onPress={handlePickMedia}
              disabled={posting}
            >

              <Ionicons
                name="image-outline"
                size={22}
                color="#7C3AED"
              />

            </TouchableOpacity>

            <TextInput
              style={styles.input}
              placeholder="Escribe un comentario..."
              placeholderTextColor="#888"
              value={commentText}
              onChangeText={setCommentText}
              multiline
            />

            <TouchableOpacity
              style={styles.postButton}
              onPress={handlePost}
              disabled={posting || !commentText.trim()}
            >

              <Text style={styles.postButtonText}>
                {posting ? "..." : "Enviar"}
              </Text>

            </TouchableOpacity>

          </View>

        </View>

      )}

      {loading ? (

        <ActivityIndicator
          size="small"
          color={ACCENT_COLOR}
          style={styles.loader}
        />

      ) : comments.length === 0 ? (

        <Text style={styles.empty}>
          Sé el primero en comentar.
        </Text>

      ) : (

        comments.map((comment) => (

          <View
            key={comment.comment_id}
            style={styles.commentCard}
          >

            <View style={styles.commentHeader}>

              <Text style={styles.commentAuthor}>
                {comment.user_name}
              </Text>

              <Text style={styles.commentDate}>
                {new Date(comment.created_at).toLocaleDateString()}
              </Text>

            </View>

            <Text style={styles.commentText}>
              {comment.comment}
            </Text>

            {comment.media && comment.media.length > 0 && (

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.mediaScroll}
              >

                {comment.media.map((item) => (

                  item.media_type === "video" ? (

                    <CommentVideoPlayer
                      key={item.media_id}
                      uri={`${API_URL}${item.media_url}`}
                    />

                  ) : (

                    <Image
                      key={item.media_id}
                      source={{
                        uri: `${API_URL}${item.media_url}`,
                      }}
                      style={styles.commentMediaImage}
                    />

                  )

                ))}

              </ScrollView>

            )}

            {(comment.user_id === currentUserId || canModerate) && (

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDelete(comment)}
              >

                <Text style={styles.deleteButtonText}>
                  {comment.user_id === currentUserId
                    ? "Eliminar"
                    : "Eliminar (moderador)"}
                </Text>

              </TouchableOpacity>

            )}

          </View>

        ))

      )}

    </View>

  );

}

const styles = StyleSheet.create({

  container: {
    marginTop: 10,
    marginBottom: 20,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 14,
  },

  composer: {
    marginBottom: 18,
  },

  previewScroll: {
    marginBottom: 10,
  },

  previewItem: {
    width: 70,
    height: 70,
    borderRadius: 10,
    overflow: "hidden",
    marginRight: 8,
    position: "relative",
    backgroundColor: "#1E1E1E",
  },

  previewImage: {
    width: "100%",
    height: "100%",
  },

  previewVideoPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#222222",
  },

  previewRemoveButton: {
    position: "absolute",
    top: 3,
    right: 3,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "rgba(0,0,0,0.75)",
    alignItems: "center",
    justifyContent: "center",
  },

  previewRemoveText: {
    color: "#FFFFFF",
    fontSize: 13,
    lineHeight: 14,
  },

  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
  },

  attachButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#1E1E1E",
    alignItems: "center",
    justifyContent: "center",
  },

  input: {
    flex: 1,
    backgroundColor: "#1E1E1E",
    color: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 44,
    maxHeight: 100,
  },

  postButton: {
    backgroundColor: ACCENT_COLOR,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  postButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },

  loader: {
    marginTop: 10,
  },

  empty: {
    color: "#777",
    fontSize: 13,
    textAlign: "center",
    marginTop: 10,
  },

  commentCard: {
    backgroundColor: "#171717",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },

  commentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  commentAuthor: {
    color: ACCENT_COLOR,
    fontWeight: "700",
    fontSize: 14,
  },

  commentDate: {
    color: "#777",
    fontSize: 11,
  },

  commentText: {
    color: "#DDDDDD",
    fontSize: 14,
    lineHeight: 20,
  },

  mediaScroll: {
    marginTop: 10,
  },

  commentMediaImage: {
    width: 150,
    height: 150,
    borderRadius: 12,
    marginRight: 8,
  },

  deleteButton: {
    alignSelf: "flex-end",
    marginTop: 8,
  },

  deleteButtonText: {
    color: "#EF4444",
    fontSize: 12,
    fontWeight: "600",
  },

});