import { useMemo } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import getHostName from "../config/getHostName";

// axios set up with the server address and the signed-in user's token
export default function useApi() {
  const token = useSelector((state) => state.userLogin.user.token);
  return useMemo(
    () =>
      axios.create({
        baseURL: getHostName(),
        timeout: 15000,
        headers: { Authorization: `Bearer ${token}` },
      }),
    [token]
  );
}
