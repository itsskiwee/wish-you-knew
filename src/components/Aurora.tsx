/**
 * Slow-moving light behind the dark screens: soft pools of the note colours drifting
 * under a film of grain. Pure CSS (transforms only), so it stays cheap on phones.
 */
export function Aurora({ visible }: { visible: boolean }) {
  return (
    <div
      aria-hidden
      className="aurora pointer-events-none absolute inset-0 overflow-hidden"
      style={{ opacity: visible ? 1 : 0 }}
    >
      <span className="aurora-orb" style={{ ["--c" as string]: "#2f3bff", ["--s" as string]: "72vmax", top: "-28vmax", right: "-22vmax", animationDuration: "38s" }} />
      <span className="aurora-orb" style={{ ["--c" as string]: "#ffa9d9", ["--s" as string]: "58vmax", top: "-18vmax", left: "-20vmax", animationDuration: "46s", animationDelay: "-12s" }} />
      <span className="aurora-orb" style={{ ["--c" as string]: "#ff5b24", ["--s" as string]: "54vmax", bottom: "-30vmax", left: "8vmax", animationDuration: "52s", animationDelay: "-30s" }} />
      <span className="aurora-orb" style={{ ["--c" as string]: "#e4ff3f", ["--s" as string]: "30vmax", bottom: "-6vmax", right: "6vmax", animationDuration: "34s", animationDelay: "-8s", opacity: 0.35 }} />
      <span className="aurora-vignette" />
      <span className="grain" />
    </div>
  );
}
