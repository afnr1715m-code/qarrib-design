import { Outlet } from "react-router-dom";
import BottomNav from "../nav/BottomNav";
import useScrollTopOnRouteChange from "../../hooks/useScrollTopOnRouteChange";

export default function TabShellLayout() {
  const scrollRef = useScrollTopOnRouteChange<HTMLDivElement>();
  return (
    <div className="relative flex h-full flex-col">
      <div ref={scrollRef} className="scrollbar-none flex-1 overflow-y-auto pb-28">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}
