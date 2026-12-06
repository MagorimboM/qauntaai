import type { ReactNode } from "react";
//import { UserButton } from "@clerk/react";
import { SideBarComp } from "@/common/components/sideBar";
import { useEffect, useState } from "react";
import { fetchCompanyInformation } from "@/common/api/api";
import { useNavigate } from "react-router";

// The frame around every page inside a workspace: the sidebar on the left,
// top bar with the account menu (profile and sign out, provided by Clerk), and
// the page itself. API errors are shown by the global error banner that wraps
// the whole signed-in app (see App), not here.

export function WorksSpaceShell({ children }: { children: ReactNode }) {
  const [companyInformation, setCompanyInformation] = useState<{
    name: string;
    id: string;
  }>({
    name: "",
    id: "",
  });
  const navigate = useNavigate();
  const companyId = localStorage.getItem("companyId");

  useEffect(() => {
    async function getCompanyInformation() {
      if (!companyId || companyId == null || companyId == undefined) {
        // navigate back to workspace:
        navigate("/");

        return null;
      }

      const companyData = await fetchCompanyInformation(companyId!);
      setCompanyInformation(companyData);
    }
    getCompanyInformation();
  }, []);
  console.log(companyInformation.name);
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#151515] font-['Inter',ui-sans-serif,system-ui,sans-serif] text-[#f2efe6]">
      <SideBarComp />
      <main className="flex h-full w-full flex-1 flex-col">
        <div className="flex min-h-0 flex-1">{children}</div>
      </main>
    </div>
  );
}