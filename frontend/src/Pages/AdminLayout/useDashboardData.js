import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import getHostName from "../../config/getHostName";

const REFRESH_MS = 60000;

const describeError = (err, fallback) =>
  err.response?.status === 401
    ? "Your session has expired. Log out and sign in again."
    : fallback;

// Loads the student queries and guests once for the whole dashboard, and
// refreshes them every minute while the tab is visible.
export default function useDashboardData(token) {
  const [queries, setQueries] = useState(null);
  const [guests, setGuests] = useState(null);
  const [queriesError, setQueriesError] = useState("");
  const [guestsError, setGuestsError] = useState("");
  const [moveError, setMoveError] = useState("");

  const api = useMemo(
    () =>
      axios.create({
        baseURL: getHostName(),
        timeout: 15000,
        headers: { Authorization: `Bearer ${token}` },
      }),
    [token]
  );

  // A refresh that overlaps a drag or a save holds old data, so it is dropped
  const dragging = useRef(false);
  const savesInFlight = useRef(0);
  const saveCount = useRef(0);

  const loadQueries = useCallback(async () => {
    const savesAtStart = saveCount.current;
    try {
      const { data } = await api.get("/api/studentQuery");
      const stale =
        dragging.current ||
        savesInFlight.current > 0 ||
        saveCount.current !== savesAtStart;
      if (!stale) setQueries(data);
      setQueriesError("");
    } catch (err) {
      setQueriesError(describeError(err, "Could not load student queries."));
    }
  }, [api]);

  const loadGuests = useCallback(async () => {
    try {
      const { data } = await api.get("/api/guests");
      setGuests(data);
      setGuestsError("");
    } catch (err) {
      setGuestsError(describeError(err, "Could not load guests."));
    }
  }, [api]);

  useEffect(() => {
    loadQueries();
    loadGuests();
    const timer = setInterval(() => {
      if (document.hidden) return;
      loadQueries();
      loadGuests();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [loadQueries, loadGuests]);

  const moveQuery = useCallback(
    async (query, progressStatus) => {
      if (query.progressStatus === progressStatus) return;
      const setStatus = (status) =>
        setQueries((prev) =>
          prev.map((q) =>
            q._id === query._id ? { ...q, progressStatus: status } : q
          )
        );

      setMoveError("");
      setStatus(progressStatus);
      savesInFlight.current += 1;
      saveCount.current += 1;
      try {
        await api.patch(`/api/studentQuery/${query._id}`, { progressStatus });
      } catch (err) {
        setStatus(query.progressStatus);
        setMoveError(
          describeError(
            err,
            `Could not move "${query.title}". It is back in ${query.progressStatus}.`
          )
        );
      } finally {
        savesInFlight.current -= 1;
      }
    },
    [api]
  );

  // Saves the reply students see under their question
  const replyQuery = useCallback(
    async (query, reply) => {
      const { data } = await api.patch(`/api/studentQuery/${query._id}`, { reply });
      setQueries((prev) => prev.map((q) => (q._id === query._id ? { ...q, reply: data.reply } : q)));
    },
    [api]
  );

  const setDragging = useCallback((value) => {
    dragging.current = value;
  }, []);

  return {
    queries,
    guests,
    queriesError,
    guestsError,
    moveError,
    loadQueries,
    loadGuests,
    moveQuery,
    replyQuery,
    setDragging,
  };
}
