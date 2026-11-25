import type { SdkErrorInfo } from "@/lib/zoom-sdk";
import type { ZoomRole } from "@/types/breakout";

import { BrandMark, SectionLabel } from "../ui";

/**
 * Fourth gate state: the app cannot run here.
 *
 * Two failures land on this screen. With no role, the SDK never connected,
 * usually because the page was opened in a web browser instead of Zoom. With
 * a role, this user is a host whose client refused the breakout capabilities.
 * The raw SDK error code is printed verbatim at the bottom, because that code
 * is the only part a host can hand to an admin or search in Zoom's documentation.
 */
export default function UnsupportedScreen({
  error,
  role,
}: {
  error: SdkErrorInfo | null;
  role: ZoomRole | null;
}) {
  const outsideZoom = role === null;

  return (
    <div className="bw-shell bw-unsupported">
      <div className="bw-card bw-card--lg bw-unsupported__card">
        <div className="bw-unsupported__brand">
          <BrandMark />
          <span>Breakout Workspace</span>
        </div>

        {outsideZoom ? (
          <>
            <h1 className="bw-unsupported__title">Open Breakout Workspace inside Zoom</h1>
            <p className="bw-unsupported__lead">
              This app runs inside a Zoom meeting, so it does not work when the link is
              opened in a web browser.
            </p>
            <ol className="bw-unsupported__steps">
              <li>Start or join a meeting in the Zoom app.</li>
              <li>Click Apps in the meeting toolbar.</li>
              <li>Open Breakout Workspace.</li>
            </ol>
            <p className="bw-unsupported__hint">
              Already in Zoom? Update Zoom to the latest version and open the app again.
            </p>
          </>
        ) : (
          <>
            <h1 className="bw-unsupported__title">This Zoom client cannot manage breakout rooms</h1>
            <p className="bw-unsupported__lead">
              Zoom did not give the app access to breakout rooms. This usually means:
            </p>
            <ul className="bw-unsupported__steps">
              <li>Zoom is out of date. Update it to the latest version.</li>
              <li>
                Breakout rooms are turned off. Turn them on in your Zoom web settings, or
                ask your account admin.
              </li>
            </ul>
          </>
        )}

        <div className="bw-unsupported__details">
          <SectionLabel>Error details</SectionLabel>
          <span className="bw-mono bw-unsupported__code">{error?.code ?? "UNKNOWN_ERROR"}</span>
          <span className="bw-unsupported__message">
            {error?.message ?? "The SDK returned no message."}
          </span>
        </div>
      </div>
    </div>
  );
}
