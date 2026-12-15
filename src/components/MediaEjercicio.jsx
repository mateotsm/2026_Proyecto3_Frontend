import { urlMedia } from "../api/client";
import { youtubeId } from "../utils/media";

/** Muestra la imagen, el GIF o el video que explica cómo se hace el ejercicio. */
export default function MediaEjercicio({ ejercicio }) {
  const { mediaUrl, mediaTipo, nombre } = ejercicio;
  if (!mediaUrl) return null;

  if (mediaTipo === "YOUTUBE") {
    const id = youtubeId(mediaUrl);
    if (!id) return null;
    return (
      <div className="media-box video">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}`}
          title={`Video: ${nombre}`}
          loading="lazy"
          allow="encrypted-media; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }
  if (mediaTipo === "VIDEO") {
    return (
      <div className="media-box">
        <video src={urlMedia(mediaUrl)} controls playsInline preload="metadata" aria-label={`Video: ${nombre}`} />
      </div>
    );
  }
  return (
    <div className="media-box">
      <img src={urlMedia(mediaUrl)} alt={`Cómo hacer: ${nombre}`} loading="lazy" />
    </div>
  );
}
