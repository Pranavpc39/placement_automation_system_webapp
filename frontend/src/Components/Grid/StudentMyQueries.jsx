import { useRef, useState, useEffect, useMemo } from "react";

import axios from "axios";
import ArrowLeft from "@mui/icons-material/ArrowCircleLeft";
import ArrowRight from "@mui/icons-material/ArrowCircleRight";

// Ag-grid imports
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import "ag-grid-enterprise";

import { useSelector } from "react-redux";
import Loader from "../../Components/Loader";

import { IconButton } from "@mui/material";
import { wrapTextCellRenderer } from "./cellRenderers";
import getHostName from "../../config/getHostName";

function StudentMyQueries() {
  // const [students, setStudents] = useState([]);
  const gridRef = useRef();

  const [gridApi, setGridApi] = useState();
  const [rowData, setRowData] = useState([]);
  const [sideBarVisible, setSideBarVisible] = useState(false);

  const userLogin = useSelector((state) => state.userLogin);
  const { token: studentToken } = userLogin.user;

  useEffect(() => {
    if (userLogin.user.student) {
      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${studentToken}`,
        },
      };

      console.log(userLogin);
      axios
        .get(`${getHostName()}/api/studentQuery?studentId=${userLogin.user.student.id}`, config)
        .then((res) => {
          console.log("std my q", res.data);
          setRowData(res.data);
        })

        .catch((err) => {
          if (err.response.status === 401) {
            console.log("Unauthorized");
          } else {
            console.error(err);
          }
        });
    }
  }, [userLogin]);

  const columns = [
    { headerName: "Title", field: "title", maxWidth: 200 },
    { headerName: "Description", field: "description", minWidth: 350, cellRenderer: wrapTextCellRenderer },
    { headerName: "Progress", field: "progressStatus", maxWidth: 125 },
    { headerName: "Reply", field: "reply", minWidth: 350, cellRenderer: wrapTextCellRenderer },
  ];

  const defColumnDefs = useMemo(
    () => ({ flex: 1, filter: true, suppressMenu: true }),
    []
  );

  const sideBar = useMemo(() => {
    return {
      toolPanels: [
        {
          id: "columns",
          labelDefault: "Columns",
          labelKey: "columns",
          iconKey: "columns",
          toolPanel: "agColumnsToolPanel",
          toolPanelParams: {
            suppressPivotMode: true,
            suppressRowGroups: true,
            suppressValues: true,
            suppressColumnFilter: false,
            suppressColumnSelectAll: false,
          },
        },
        {
          id: "filters",
          labelDefault: "Filters",
          labelKey: "filters",
          iconKey: "filter",
          toolPanel: "agFiltersToolPanel",
          toolPanelParams: {
            suppressFilterSearch: true,
            suppressExpandAll: true,
          },
        },
        {
          id: "QuickSearch",
          labelDefault: "Quick Search",
          labelKey: "QuickSearch",
          iconKey: "menu",
          toolPanel: () => (
            <div>
              <h4>Global Search</h4>
              <input
                placeholder="Search..."
                type="search"
                style={{
                  width: 190,
                  height: 35,
                  outline: "none",
                  border: "none",
                  borderBottom: `1px #181616 solid`,
                  padding: `0 5px`,
                }}
                onChange={applyQuickFilter}
              />
            </div>
          ),
        },
      ],
      hiddenByDefault: true,
      defaultToolPanel: "Filters",
      // position: "right",
    };
  }, []);

  useEffect(() => {
    if (gridApi) {
      gridApi.setSideBarVisible(sideBarVisible);
      gridApi.openToolPanel("filters");
    }
  }, [sideBarVisible]);

  const onGridReady = (params) => {
    // const getGuestsData = async () => {
    //   try {
    //     setRowData(students)
    //     console.log(rowData);
    //   } catch (error) {
    //     alert("Error in GuestsApprovalGrid", error.message);
    //   }
    // };

    // console.log("in onGrid ready");
    setGridApi(params.api);
    // getGuestsData();
  };

  useEffect(() => {
    if (gridApi) {
      const filterModel = {
        collegeRegistrationNumber: {
          filterType: "text",
          type: "equals",
          filter: "EFGH1234",
        },
      };
      gridApi.setFilterModel(filterModel);
      gridApi.onFilterChanged();
    }
  }, [gridApi]);

  const applyQuickFilter = (e) => {
    const searchText = e.target.value;
    gridApi.api.setQuickFilter(searchText);
  };

  const onFirstDataRendered = (params) => {
    console.log("Filter model working");
  };

  return (
    <div>
      <h1 style={{ marginTop: "50px", marginLeft: "20px" }}>My Queries</h1>
      <div
        style={{
          height: "500px",
          width: "92%",
          padding: "20px",
          display: "flex",
          justifyContent: "flex-start",
        }}
      >
        <div
          className="ag-theme-alpine"
          style={{ height: "100%", width: "100%" }}
        >
          <AgGridReact
            rowData={rowData}
            ref={gridRef}
            columnDefs={columns}
            defaultColDef={defColumnDefs}
            onGridReady={onGridReady}
            sideBar={sideBar}
            onFirstDataRendered={onFirstDataRendered}
            rowHeight={60}
          />
        </div>
        <div
          style={{
            backgroundColor: "white",
            borderWidth: "1px 1px 1px 0px",
            borderColor: "rgb(194, 194, 194)",
            borderStyle: "solid",
          }}
        >
          {!sideBarVisible ? (
            <IconButton
              onClick={() => {
                setSideBarVisible((prev) => !prev);
              }}
            >
              <ArrowLeft style={{ color: "#E9A630" }} />
            </IconButton>
          ) : (
            <IconButton
              onClick={() => {
                setSideBarVisible((prev) => !prev);
              }}
            >
              <ArrowRight style={{ color: "#E9A630" }} />
            </IconButton>
          )}
          {/* <button
          onClick={() => {
            setSideBarVisible((prev) => !prev);
          }}
        >
          Toggle Sidebar
        </button> */}
        </div>
      </div>
    </div>
  );
}

export default StudentMyQueries;
