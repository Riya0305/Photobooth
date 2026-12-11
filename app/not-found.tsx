import Link from "next/link";

export default function NotFound() {
  return (
    <section className="booth">
      <h1 className="sign">Out of order</h1>
      <p className="lede">This booth link doesn’t exist. Double-check the link, or start a new strip.</p>
      <Link className="btn" href="/">Start a new strip</Link>
    </section>
  );
}
