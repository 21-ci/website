import { Container } from "./Container";

export function SectionDivider() {
  return (
    <div aria-hidden="true">
      <Container>
        <div
          className="h-px"
          style={{
            background: "linear-gradient(to right, transparent, rgba(255,255,255,0.14) 20%, rgba(255,255,255,0.14) 80%, transparent)",
          }}
        />
      </Container>
    </div>
  );
}
