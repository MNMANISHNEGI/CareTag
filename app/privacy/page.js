export const metadata = { title: "Privacy — CareTag" };

export default function Privacy() {
  return (
    <div className="narrow">
      <article className="card prose">
        <h1>Privacy</h1>
        <p className="muted">Last updated: 12 December 2026</p>

        <h2>What is stored</h2>
        <ul>
          <li>Your account email. Your password is stored only in scrambled (hashed) form.</li>
          <li>
            For each animal: name, type, up to five photos, usual place, notes, health details, vet contact
            and the names and phone numbers of up to three caretakers.
          </li>
          <li>
            For each sighting you post: up to three photos, the place, an optional location pin
            (rounded to about 100 metres), your notes, and your name and phone number.
          </li>
          <li>For each Paw-blog story: the title, text, the name you enter, and an optional photo.</li>
          <li>Reports you make about a sighting or story, together with your account.</li>
          <li>Your sign-in is remembered in your browser.</li>
        </ul>

        <h2>Who can see it</h2>
        <ul>
          <li>
            <strong>Anyone who scans a tag or has its link</strong> can see that animal’s details,
            including caretaker names and phone numbers. Add a person only with their consent.
          </li>
          <li>
            <strong>Anyone</strong>, without an account, can see sightings with the poster’s name,
            phone number and place, and can read stories with the author’s name.
          </li>
          <li>Other caretakers cannot see or change your animals, sightings or stories.</li>
          <li>Reports are seen only by the people who run CareTag.</li>
          <li>The people who run CareTag can access stored data to operate the service.</li>
        </ul>

        <h2>Location</h2>
        <p>
          A person who finds an animal may choose to share their location. It is placed in a
          WhatsApp message that they send themselves. CareTag does not save it.
        </p>

        <h2>Other services used</h2>
        <ul>
          <li>Supabase stores accounts and animal details.</li>
          <li>GitHub Pages hosts the website.</li>
          <li>Cloudflare may run a security check on the sign-in page.</li>
          <li>WhatsApp and Google Maps are used only when you open those links.</li>
        </ul>
        <p>These services may record technical details such as your IP address.</p>

        <h2>Your choices</h2>
        <ul>
          <li>
            Edit, pause or delete an animal, a sighting or a story at any time from “My animals”.
          </li>
          <li>
            Deleting removes the details from CareTag, and an animal’s tag stops working. Copies
            may remain for a while in the service providers’ backups or logs.
          </li>
          <li>Sightings stop being listed after 45 days unless you renew them.</li>
          <li>
            To delete your account, or if your number was added without your consent,{" "}
            <a href="https://github.com/MNMANISHNEGI/CareTag/issues">open a request on GitHub</a>.
            Requests there are public, so do not include phone numbers or other personal details.
          </li>
        </ul>
        <p>CareTag shows no ads and does not sell your data.</p>
      </article>
    </div>
  );
}
