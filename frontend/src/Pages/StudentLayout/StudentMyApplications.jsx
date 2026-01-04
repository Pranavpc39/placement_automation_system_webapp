import { useRef, useState, useEffect, useMemo, useCallback } from "react";

import axios from "axios";
import ArrowLeft from "@mui/icons-material/ArrowCircleLeft";
import ArrowRight from "@mui/icons-material/ArrowCircleRight";
import { IconButton } from "@mui/material";

// Ag-grid imports
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import "ag-grid-enterprise";

import { useSelector } from "react-redux";
import { modalCellRenderer } from "../../Components/Grid/cellRenderers";
import getHostName from "../../config/getHostName";

export default function StudentMyApplications() {
  const [gridApi, setGridApi] = useState();
  const [rowData, setRowData] = useState([]);
  const [sideBarVisible, setSideBarVisible] = useState(false);

  const userLogin = useSelector((state) => state.userLogin);
  const { student: studentData } = userLogin.user;
  const { token: studentToken } = userLogin.user;

  const columns = [
    {
      headerName: "Company Name",
      field: "job.company.name",
      filter: "agTextColumnFilter",
    },
    {
      headerName: "Company Email",
      field: "job.company.email",
      filter: "agTextColumnFilter",
      minWidth: 175,
    },

    {
      headerName: "Job Role",
      field: "job.jobRole",
      filter: "agTextColumnFilter",
    },

    {
      headerName: "Compensation",
      field: "job.compensation",
      filter: "agNumberColumnFilter",
    },
    {
      headerName: "Feedback",
      field: "job.company.feedback",
      cellRenderer: modalCellRenderer
    },
  ];

  const defColumnDefs = useMemo(
    () => ({ flex: 1, sortable: true, filter: true, suppressMenu: true }),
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
    };
  }, []);

  useEffect(() => {
    if (gridApi) {
      gridApi.setSideBarVisible(sideBarVisible);
      gridApi.openToolPanel("filters");
    }
  }, [sideBarVisible]);

  useEffect(() => {
    const getMyApplications = async () => {
      try {
        const config = {
          headers: {
            "Content-type": "application/json",
            Authorization: `Bearer ${studentToken}`,
          },
        };

        const { data } = await axios.get(
          `${getHostName()}/api/students/${studentData.id}/jobApplications`,
          config
        );
        console.log("data jobApps", data.jobApplications);
        setRowData(data.jobApplications);
        return true;
      } catch (error) {
        console.log(error);
        // alert("Error in Student applications why oo why", error.message);
      }
    };
    if (studentToken && studentData) {
      getMyApplications();
    }
  }, [studentToken, studentData]);

  const onGridReady = useCallback((params) => {
    setGridApi(params.api);
  }, []);

  const applyQuickFilter = (e) => {
    const searchText = e.target.value;
    gridApi.api.setQuickFilter(searchText);
  };

  return (
    <div style={{ marginTop: "50px" }}>
      <h2>My Job Applications</h2>
      <div
        style={{
          height: "500px",
          width: "92%",
          padding: "20px",
          display: "flex",
          justifyContent: "flex-start",
          marginTop: "30px",
        }}
      >
        <div
          className="ag-theme-alpine"
          style={{ height: "100%", width: "100%" }}
        >
          <AgGridReact
            rowData={rowData}
            columnDefs={columns}
            defaultColDef={defColumnDefs}
            onGridReady={onGridReady}
            sideBar={sideBar}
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
