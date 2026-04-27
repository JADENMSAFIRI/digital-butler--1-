import { Platform } from "react-native";
import { FadeInDown } from "react-native-reanimated";

export function fadeIn(delay = 0) {
  if (Platform.OS === "web") return undefined;
  return FadeInDown.delay(delay).duration(500);
}
