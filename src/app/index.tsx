import { StyleSheet, Text, View } from "react-native";
import React from "react";
import { useDeviceMotion } from "@/hooks/use-device-motion";

const IndexScreen = () => {
  const { avl, data } = useDeviceMotion();
  console.log(avl, data);
  return <View></View>;
};

export default IndexScreen;

const styles = StyleSheet.create({});