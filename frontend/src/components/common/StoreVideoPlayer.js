import React from "react";

import {
  StyleSheet,
} from "react-native";

import {
  useVideoPlayer,
  VideoView,
} from "expo-video";

export default function StoreVideoPlayer({
  uri,
  style,
}) {

  const player = useVideoPlayer(uri, (instance) => {
    instance.loop = false;
  });

  return (

    <VideoView
      style={[styles.video, style]}
      player={player}
      nativeControls
      allowsFullscreen
      allowsPictureInPicture
    />

  );

}

const styles = StyleSheet.create({

  video: {
    width: "100%",
    height: 200,
    borderRadius: 14,
    backgroundColor: "#000",
  },

});