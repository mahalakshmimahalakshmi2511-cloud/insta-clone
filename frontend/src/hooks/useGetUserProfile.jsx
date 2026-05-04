import { useEffect } from "react";
import api from "../lib/api";
import { useDispatch } from "react-redux";

const useGetUserProfile = (userId, setProfileData) => {

    useEffect(() => {
        const fetchUserProfile = async () => {
            if (!userId) return;
            try {
                const res = await api.get(`/user/profile/${userId}`);
                if (res.data.success) {
                    setProfileData(res.data.user);
                }
            } catch (error) {
                console.error("Error fetching user profile:", error);
            }
        };

        fetchUserProfile();
    }, [userId]);
};

export default useGetUserProfile;
