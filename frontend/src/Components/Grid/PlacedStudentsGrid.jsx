import { useState, useEffect, useMemo, useCallback, useRef } from "react";
// Ag-grid imports
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import "ag-grid-enterprise";

// Npm imports
import axios from "axios";
import { useSelector } from "react-redux";
import ArrowLeft from "@mui/icons-material/ArrowCircleLeft";
import ArrowRight from "@mui/icons-material/ArrowCircleRight";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";

import { IconButton } from "@mui/material";
import { Button } from "react-bootstrap";
import getHostName from "../../config/getHostName";

pdfMake.vfs = pdfFonts.pdfMake.vfs;

const StudentApplicationForJobGrid = ({ jobId, company, jobRole }) => {
  const [gridApi, setGridApi] = useState();
  const [rowData, setRowData] = useState([]);
  const [placedStudents, setPlacedStudents] = useState([]);
  const [sideBarVisible, setSideBarVisible] = useState(false);

  const userLogin = useSelector((state) => state.userLogin);
  const { token: adminToken } = userLogin.user;

  const [columnsDefs, setColumnsDefs] = useState([
    {
      headerName: "Email",
      field: "email",
      filter: "agTextFilter",
      minWidth: 225,
      headerCheckboxSelection: true,
      checkboxSelection: true,
    },
    {
      headerName: "Name",
      field: "name",
      valueGetter: (params) => {
        return `${params.data.name.firstName} ${params.data.name.lastName}`;
      },
      filter: "agTextFilter",
      minWidth: 175,
    },
    {
      headerName: "College Number",
      field: "collegeRegistrationNumber",
      filter: "agTextFilter",
      initialHide: true,
    },
    {
      headerName: "Mobile No.",
      field: "mobileNumber",
      filter: "agTextFilter",
      minWidth: 175,
    },
  ]);

  const defColumnDefs = useMemo(
    () => ({ flex: 1, sortable: true, filter: true, suppressMenu: true }),
    []
  );

  const exportToCsv = (params) => {
    gridApi.exportDataAsCsv({
      fileName: `${company}_${jobRole}_selected_list`,
      allColumns: true,
    });
  };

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
      defaultToolPanel: "Columns",
      // position: "right",
    };
  }, []);

  // Toggling sidebar
  useEffect(() => {
    if (gridApi) {
      gridApi.setSideBarVisible(sideBarVisible);
      // gridApi.openToolPanel("filters");
    }
  }, [sideBarVisible]);

  const onGridReady = (params) => {
    const getJobApplications = async () => {
      try {
        const config = {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${adminToken}`,
          },
        };
        const { data: placedStudentData } = await axios.get(
          `${getHostName()}/api/jobs/${jobId}/placed`,
          config
        );

        const mappedData = placedStudentData.map(
          (placedStudent) => placedStudent.student
        );
        setRowData(mappedData);
      } catch (error) {
        console.log(error);
        alert("Error in StudentApplicationForJobGrid", error.message);
      }
    };

    getJobApplications().then(() => {
      setGridApi(params.api);
    });
  };

  const applyQuickFilter = (e) => {
    const searchText = e.target.value;
    gridApi.api.setQuickFilter(searchText);
  };

  const deletePlacedClick = () => {
    const studentIds = gridApi.getSelectedRows().map((student) => student.id);

    const payload = {
      job: jobId,
      placedStudents: studentIds,
    };

    console.log(studentIds);
    const config = {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
    };
    console.log(config);
    axios
      .patch(`${getHostName()}/api/jobs/${jobId}/placed/`, payload, config)
      .then((res) => {
        alert("Deleted successfully");
        gridApi.refreshCells();
      })
      .catch((error) => {
        console.log(error);
        if (error.response && error.response.data) {
          const msg = error.response.data.message;
          alert(msg);
        } else {
          alert(error.message);
        }
      });
  };

  return (
    <>
      <div
        style={{
          height: "70vh",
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
            columnDefs={columnsDefs}
            defaultColDef={defColumnDefs}
            onGridReady={onGridReady}
            rowSelection={"multiple"}
            rowMultiSelectWithClick={true}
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
      <div
        style={{
          display: "flex",
          width: "89%",
          flex: 1,
          marginLeft: "1.2rem",
          justifyContent: "space-between",
        }}
      >
        <Button variant="primary" onClick={exportToCsv}>
          <span style={{ textAlign: "center" }}>Download Placed List</span>
        </Button>
        <Button variant="danger" onClick={deletePlacedClick}>
          <span style={{ textAlign: "center" }}>Remove Selected Students</span>
        </Button>
      </div>
    </>
  );
};

export default StudentApplicationForJobGrid;
