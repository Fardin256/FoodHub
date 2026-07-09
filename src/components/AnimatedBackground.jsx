export default function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <div
        className="blob blob-1 w-[500px] h-[500px] bg-accent top-[-100px] left-[-100px]"
      />
      <div
        className="blob blob-2 w-[450px] h-[450px] bg-gold top-[40%] right-[-150px]"
      />
      <div
        className="blob blob-1 w-[400px] h-[400px] bg-veg/40 bottom-[-150px] left-[20%]"
        style={{ animationDelay: "-6s" }}
      />
    </div>
  );
}