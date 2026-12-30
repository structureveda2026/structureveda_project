import "../../styles/reportBook3d.css";
import AstroWheel from "../hero/AstroWheel";
import useAstroImage from "../../hooks/useAstroImage";

/**
 * The Annual Report as a closed 3D book, with the same cover as the delivered
 * report. The name and birth line are placeholders, never a customer's details.
 *
 * `image` is optional: a picture that covers the whole front of the book.
 */
const ReportBook3D = ({ image }) => {
  const { src, onError } = useAstroImage(image);

  return (
    <div className="ar-book3d" role="img" aria-label="The Annual Astrology Report 2027 as a printed book">
      <div className="ar-book3d-scene" aria-hidden="true">
        <span className="ar-book3d-shadow" />
        <div className="ar-book3d-body">
          <span className="ar-book3d-back" />
          <span className="ar-book3d-back-edge" />
          <span className="ar-book3d-spine" />
          <span className="ar-book3d-pages-side" />
          <span className="ar-book3d-pages-top" />
          <span className="ar-book3d-pages-bottom" />
          <span className="ar-book3d-pages-front" />

          <div className="ar-book3d-cover">
            <span className="ar-book3d-inside" />
            <span className="ar-book3d-cover-edge" />
            <span className="ar-book3d-cover-top" />
            <div className="ar-book3d-front">
              {src ? (
                <img src={src} alt="" loading="lazy" decoding="async" draggable="false" onError={onError} />
              ) : (
                <>
                  <p className="ar-book3d-mantra ar-deva" lang="sa">
                    <span>शुभ</span>
                    <strong>ॐ गं गणपतये नमः</strong>
                    <span>लाभ</span>
                  </p>
                  <div className="ar-book3d-wheel">
                    <AstroWheel showChart={false} />
                  </div>
                  <p className="ar-book3d-title">Annual Astrology Report 2027</p>
                  <p className="ar-book3d-name">Your Name</p>
                  <p className="ar-book3d-birth">Date · Time · Place of Birth</p>
                  <p className="ar-book3d-brand">Veda Structure</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportBook3D;