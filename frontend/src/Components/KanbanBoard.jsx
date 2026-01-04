import React, { useCallback, useEffect, useState } from "react";
import KanbanColumn from "./KanbanColumn";
import { v4 as uuidv4 } from "uuid";
import axios from "axios";
import { useSelector } from "react-redux";
import getHostName from "../config/getHostName";

export default function KanbanBoard() {
  const userLogin = useSelector((state) => state.userLogin);
  const { token: adminToken } = userLogin.user;

  const config = {
    headers: {
      "Content-type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    },
  };

  const [boards, setBoards] = useState([]);

  const [targetCard, setTargetCard] = useState({
    bid: "",
    cid: "",
  });

  const addCard = (title, desc, index, callback) => {
    let temp_data = [...boards];
    temp_data[index].cards.push({
      id: uuidv4(),
      title: title,
    });
    setBoards(temp_data);
  };

  const handleDragEnter = (bid, cid) => {
    // console.log({bid, cid});
    if (targetCard.cid === cid) return;
    setTargetCard({
      bid,
      cid,
    });
  };

  const fetchQueries = async () => {
    try {
      const {data} = await axios.get(`${getHostName()}/api/studentQuery`, config);
      const openQueries = [];
      const inProgressQueries = [];
      const closedQueries = [];
      data.forEach((stdQuery) => {
        if (stdQuery.progressStatus === "Open") {
          openQueries.push({
            id: uuidv4(),
            objId: stdQuery.id,
            title: stdQuery.title,
            description: stdQuery.description,
            labels: [{ title: "priority", color: "red" }],
          });
        } else if (stdQuery.progressStatus === "In-progress") {
          inProgressQueries.push({
            id: uuidv4(),
            objId: stdQuery.id,
            title: stdQuery.title,
            description: stdQuery.description,
            labels: [{ title: "medium", color: "orange" }],
          });
        } else if (stdQuery.progressStatus === "Closed") {
          closedQueries.push({
            id: uuidv4(),
            objId: stdQuery.id,
            title: stdQuery.title,
            description: stdQuery.description,
            labels: [{ title: "completed", color: "green" }],
          });
        }
      });
      const boardsDataMapped = [
        {
          id: uuidv4(),
          title: "Open",
          columnColor: "red",
          cards: openQueries,
        },
        {
          id: uuidv4(),
          title: "In-progress",
          columnColor: "blue",
          cards: inProgressQueries,
        },
        {
          id: uuidv4(),
          title: "Closed",
          columnColor: "green",
          cards: closedQueries,
        },
      ];
      console.log('boardsDataMapped', boardsDataMapped)
      return boardsDataMapped;
    } catch (error) {
      console.log("Fetching students queries went wrong", err);
      throw error
    }
  }


  useEffect(() => {
    fetchQueries().then(res => {
      console.log('res', res);
      setBoards(res)})
    const interval = setInterval(() => {
      fetchQueries().then(res => {
        console.log('res', res);
        setBoards(res)})
    }, 60000);

    return () => {
      clearInterval(interval)
    }
  }, []);

  const changeProgress = async (sourceCard, t_boardIndex) => {
    let progressStatus;
    if (t_boardIndex === 0) {
      progressStatus = "Open";
    } else if (t_boardIndex === 1) {
      progressStatus = "In-progress";
    } else {
      progressStatus = "Closed";
    }

    axios
      .patch(
        `${getHostName()}/api/studentQuery/${sourceCard.objId}`,
        { progressStatus },
        config
      )
      .then((res) => {
        console.log("Successfull");
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const handleDragEnd = (bid, cid) => {
    let s_boardIndex, s_cardIndex, t_boardIndex, t_cardIndex;
    s_boardIndex = boards.findIndex((item) => item.id === bid);
    if (s_boardIndex < 0) return;

    s_cardIndex = boards[s_boardIndex]?.cards?.findIndex(
      (item) => item.id === cid
    );
    if (s_cardIndex < 0) return;

    t_boardIndex = boards.findIndex((item) => item.id === targetCard.bid);
    if (t_boardIndex < 0) return;

    t_cardIndex = boards[t_boardIndex]?.cards?.findIndex(
      (item) => item.id === targetCard.cid
    );
    if (t_cardIndex < 0) return;

    console.log({ s_boardIndex, s_cardIndex, t_boardIndex, t_cardIndex });

    const tempBoards = [...boards];
    const sourceCard = tempBoards[s_boardIndex].cards[s_cardIndex];
    if (t_boardIndex == 2) {
      sourceCard.labels = [
        {
          title: "completed",
          color: "green",
        },
      ];
    }
    tempBoards[s_boardIndex].cards.splice(s_cardIndex, 1);
    tempBoards[t_boardIndex].cards.splice(t_cardIndex, 0, sourceCard);
    setBoards(tempBoards);
    changeProgress(sourceCard, t_boardIndex)
    setTargetCard({
      bid: "",
      cid: "",
    });
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        padding: "20px",
        display: "flex",
        flexWrap: "wrap",
      }}
    >
      {boards.map((board, index) => (
        <KanbanColumn
          key={board.id}
          setBoards={setBoards}
          index={index}
          board={board}
          handleDragEnter={handleDragEnter}
          handleDragEnd={handleDragEnd}
          addCard={addCard}
        />
      ))}
    </div>
  );
}
