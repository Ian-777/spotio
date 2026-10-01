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
} from "react-native";

import {
  getEventComments,
  createEventComment,
  deleteEventComment,
} from "../../services/eventsService";

const ACCENT_COLOR = "#7C3AED";

export default function EventComments({
  eventId,
  userToken,
  currentUserId,
}) {

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [posting, setPosting] = useState(false);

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

  async function handlePost() {

    if (!commentText.trim()) {
      return;
    }

    try {

      setPosting(true);

      await createEventComment(
        userToken,
        eventId,
        commentText.trim()
      );

      setCommentText("");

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

        <View style={styles.inputRow}>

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

            {(comment.user_id === currentUserId) && (

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDelete(comment)}
              >

                <Text style={styles.deleteButtonText}>
                  Eliminar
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

  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    marginBottom: 18,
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