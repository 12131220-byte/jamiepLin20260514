import { PostureType } from "@/types/types";
import KegelExerciseSession, { type KegelExerciseSessionProps } from "./KegelExerciseSession";

export default function SittingKegelExerciseSession(
  props: KegelExerciseSessionProps,
) {
  return <KegelExerciseSession {...props} type={PostureType.SITTING} />;
}