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
  autoPlay = false,
  contentFit = "contain",
}) {

  const player = useVideoPlayer(uri, (instance) => {
    instance.loop = false;

    if (autoPlay) {
      instance.play();
    }
  });

  return (

    <VideoView
      style={[styles.video, style]}
      player={player}
      contentFit={contentFit}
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