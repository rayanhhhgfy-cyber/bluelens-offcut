import { Stage } from "@/components/offcut/stage";
import { Smooth, Loader, Nav, Cursor } from "@/components/offcut/chrome";
import { Sections } from "@/components/offcut/sections";

export default function Home() {
  return (
    <main>
      <Loader />
      <Smooth />
      <Cursor />
      <Nav />
      <Stage />
      <Sections />
    </main>
  );
}
