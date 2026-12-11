import MistBackground from "./MistBackground";

export default function MistShell({ children }: { children?: React.ReactNode }) {
  return (
    <>
      <MistBackground />
      {children}
    </>
  );
}
