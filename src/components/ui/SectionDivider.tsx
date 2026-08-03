import { Container } from "./Container";
import { useTheme } from "../../context/ThemeContext";

/**
 * A soft seam between sections: a hairline that fades to transparent at both
 * ends instead of a hard edge-to-edge rule, so sections flow into each other.
 */
export function SectionDivider() {
  const { theme } = useTheme();
  const L = theme === "light";
  return (
    <div aria-hidden="true">
      <Container>
        <div
          className="h-px"
          style={{
            background: `linear-gradient(to right, transparent, ${
              L ? "rgba(17,24,39,0.10)" : "rgba(255,255,255,0.14)"
            } 20%, ${
              L ? "rgba(17,24,39,0.10)" : "rgba(255,255,255,0.14)"
            } 80%, transparent)`,
          }}
        />
      </Container>
    </div>
  );
}
