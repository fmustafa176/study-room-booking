import Form from "next/form";

export default function RoomSearch({ q = "" }: { q?: string }) {
  return (
    <Form action="/resources" className="max-w-xl" role="search">
      <label htmlFor="q" className="label">Room or building</label>
      <div className="flex gap-2">
        <input id="q" key={q} name="q" type="search" defaultValue={q} className="field" />
        <button className="btn">Search</button>
      </div>
    </Form>
  );
}
