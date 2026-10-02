import {
  StyleSheet,
} from "react-native";

import {
  useVideoPlayer,
  VideoView,
} from "expo-video";

export default function CommentVideoPlayer({ uri }) {

  const player = useVideoPlayer(uri, (player) => {
    player.loop = false;
  });

  return (

    <VideoView
      style={styles.video}
      player={player}
      allowsFullscreen
      allowsPictureInPicture
      nativeControls
    />

  );

}

const styles = StyleSheet.create({

  video: {
    width: 150,
    height: 150,
    borderRadius: 12,
    backgroundColor: "#000",
  },

});