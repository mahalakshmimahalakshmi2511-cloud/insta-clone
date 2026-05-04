import Posts from "./Posts";
import RightSidebar from "./RightSidebar";
import StoriesBar from "./StoriesBar";
import useGetAllPost from "@/hooks/useGetAllPost";
import useGetSuggestedUsers from "@/hooks/useGetSuggestedUsers";

const Feed = () => {
  useGetAllPost();
  useGetSuggestedUsers();

  return (
    <div className="flex w-full h-full justify-center lg:gap-10">
      {/* Main Feed - Full width on mobile/tablet */}
      <div className="flex flex-col w-full max-w-2xl px-0 sm:px-4 lg:px-0 mt-4 md:mt-8">
        {/* Stories Bar */}
        <div className="w-full mb-6">
          <StoriesBar />
        </div>

        {/* Posts */}
        <div className="w-full pb-20 md:pb-0">
          <Posts />
        </div>
      </div>

      {/* Right Sidebar - Hidden on mobile and tablet, visible on desktop */}
      <div className="hidden lg:block w-80 flex-shrink-0 pt-8">
        <RightSidebar />
      </div>
    </div>
  );
};

export default Feed;
