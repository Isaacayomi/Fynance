import { Sector } from "recharts";
import type { PieSectorShapeProps } from "recharts/types/polar/Pie";

export function PieShape(props: PieSectorShapeProps) {
  return (
    <Sector
      {...props}
      fill={props.fill}
      stroke="transparent"
      strokeWidth={0}
    />
  );
}
