import { currentUser } from "@/lib/auth";
import { UserInfo } from "@/components/user-info";

const ServerPage = async () => {
  const user = await currentUser();

  return ( 
    <UserInfo
        label="📱 Client component"
        user={{
          ...user,
          role: user?.role?.name, 
        }}
      />
   );
}
 
export default ServerPage;