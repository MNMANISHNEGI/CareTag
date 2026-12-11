import Link from "next/link";

export const metadata = { title: "Terms — CareTag" };

export default function Terms() {
  return (
    <div className="narrow">
      <article className="card prose">
        <h1>Terms of use</h1>
        <p className="muted">Last updated: 12 December 2026</p>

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

        <h2>Spot &amp; adopt</h2>
        <ul>
          <li>
            Anyone with an account can post an animal they have seen, with photos and the place.
            People who would like to adopt contact the poster directly, using the name and number
            the poster chose to show.
          </li>
          <li>
            <strong>CareTag never sells, buys, rehomes or transports animals.</strong> It takes no
            fee or commission and handles no money.
          </li>
          <li>Post only an animal you have really seen, and only a place and details that are true.</li>
          <li>Sightings are listed for 45 days. The poster can renew, edit, or delete them.</li>
        </ul>

        <h2>Paw-blog</h2>
        <ul>
          <li>Stories are public and appear with the name the writer enters.</li>
          <li>
            Write only your own story. Do not include anyone’s phone number or address, and do not
            use it for advertising.
          </li>
        </ul>

        <h2>We are only a bridge</h2>
        <p>
          CareTag is a noticeboard that connects people. It is not a registered adoption agency,
          rescue, shelter, veterinary service or legal go-between. We do not check posts, posters
          or adopters, and we cannot check an animal’s health, owner or temperament. Whatever is
          agreed is between the people involved. They are responsible for it, including checking
          that an animal has no owner, following the law, and caring for the animal afterwards.
        </p>

        <h2>Not allowed</h2>
        <ul>
          <li>False, abusive or unlawful content.</li>
          <li>
            Selling an animal, asking for or offering payment for one, breeding or trading animals.
          </li>
          <li>Collecting other people’s numbers, spamming or harassing caretakers or posters.</li>
          <li>Trying to break into or overload the service.</li>
        </ul>
        <p>
          Signed-in people can report a sighting or story. When several different people report the
          same one, it is hidden until it is checked. Posts, tags or accounts that break these rules
          may be removed.
        </p>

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
