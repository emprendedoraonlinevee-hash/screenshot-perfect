interface LoadingScreenProps {
  percentage: number;
  complete: boolean;
}

export default function LoadingScreen({ percentage, complete }: LoadingScreenProps) {
  const progress = Math.max(0, Math.min(100, percentage));

  return (
    <main
      className={`asset-loading-screen${complete ? " complete" : ""}`}
      aria-label="Cargando Sunville"
    >
      <section className="asset-loading-card">
        <span className="asset-loading-mark" aria-hidden="true">
          ✦
        </span>
        <h1>SUNVILLE</h1>
        <p>Cargando mundo... {progress}%</p>
        <div
          className="asset-loading-track"
          role="progressbar"
          aria-label="Precarga de imágenes"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
      </section>
    </main>
  );
}
