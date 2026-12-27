import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

const Layout = () => (
  <div className="min-h-[calc(100dvh-4.5rem)] bg-paper-100/45">
    <div className="container-page py-7 sm:py-10 lg:py-12">
      <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <Sidebar />
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  </div>
);

export default Layout;
