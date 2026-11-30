import Link from "next/link";

export const metadata = { title: "Terms — CareTag" };

export default function Terms() {
  return (
    <div className="narrow">
      <article className="card prose">
        <h1>Terms of use</h1>
        <p className="muted">Last updated: 1 December 2026</p>

        <h2>What CareTag is</h2>
        <p>
          A free tool that helps a person who finds a community animal reach its caretakers. It
          is not an emergency, veterinary or rescue service.
        </p>

        <h2>Your responsibilities</h2>
        <ul>
          <li>Add only animals you help to look after.</li>
          <li>Add a name or phone number only with that person’s consent.</li>
          <li>Keep details correct, and pause or delete tags that are no longer used.</li>
          <li>Fit collars safely and check often that they are not tight or causing harm.</li>
        </ul>

        <h2>Not allowed</h2>
        <ul>
          <li>False, abusive or unlawful content.</li>
          <li>Collecting other people’s numbers, spamming or harassing caretakers.</li>
          <li>Trying to break into or overload the service.</li>
        </ul>
        <p>Tags or accounts that break these rules may be removed.</p>

        <h2>No guarantee</h2>
        <p>
          The service is provided as it is. It may be unavailable, and a tag may be lost, damaged
          or ignored. As far as the law allows, the people who run CareTag are not responsible for
          loss or harm that results from using it.
        </p>

        <p>
          See also the <Link href="/privacy">privacy page</Link>.
        </p>
      </article>
    </div>
  );
}
