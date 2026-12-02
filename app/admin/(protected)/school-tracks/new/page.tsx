import { TrackForm } from "../track-form";

export default function NewSchoolTrackPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold mb-5">New track</h1>
      <p className="text-muted text-sm mb-5 max-w-xl">
        Save the track first — you&rsquo;ll add its weeks and classes from its page afterward.
      </p>
      <TrackForm />
    </div>
  );
}
