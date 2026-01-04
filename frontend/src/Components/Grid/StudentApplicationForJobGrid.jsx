import { useState, useEffect, useMemo, useCallback } from "react";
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

import { Alert, IconButton } from "@mui/material";
import { Button } from "react-bootstrap";
import getHostName from "../../config/getHostName";

pdfMake.vfs = pdfFonts.pdfMake.vfs;

const StudentApplicationForJobGrid = ({ jobId, company, jobRole }) => {
  const [gridApi, setGridApi] = useState();
  const [rowData, setRowData] = useState([]);
  const [sideBarVisible, setSideBarVisible] = useState(false);

  const userLogin = useSelector((state) => state.userLogin);
  const { token: adminToken } = userLogin.user;

  const columnsDefs = [
    {
      headerName: "Email",
      field: "email",
      filter: "agTextFilter",
      minWidth: 225,
      headerCheckboxSelection: true,
      checkboxSelection: true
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
    { headerName: "Mobile No.", field: "mobileNumber", filter: "agTextFilter" },
    {
      headerName: "Branch",
      field: "academicDetails.branch",
      minWidth: 80,
      maxWidth: 90,
    },
    {
      headerName: "CGPA",
      field: "academicDetails.cgpa",
      minWidth: 60,
    },
    {
      headerName: "Tenth %",
      field: "academicDetails.tenthPercentage",
      minWidth: 90,
    },
    {
      headerName: "Twelth %",
      field: "academicDetails.twelthPercentage",
      minWidth: 100,
    },
    {
      headerName: "Resume",
      field: "resume",
      minWidth: 100,
      cellRenderer: (params) => {
        if (!params.value) return "-";

        const value = params.value.split("\\").at(2);
        return (
          <a href={params.value} target="_blank">
            Link
          </a>
        );
      },
    },
  ];

  const isRowSelectable = useCallback((params) => {
    let yes = true;
    if(params.data && params.data.isPlacedDream ) {
      yes = false;
    }
    if(params.data && params.data.isPlaced)
    yes = false;

    return yes;
  }, []);

  const defColumnDefs = useMemo(
    () => ({ flex: 1, sortable: true, filter: true, suppressMenu: true }),
    []
  );

  // const exportToPdf = useCallback(() => {
  //   // Get the grid data as JSON
  //   const rowDataPdf = []
  //    gridApi.forEachNode((node) => {
  //     rowDataPdf.push(node.data)
  //   });

  //   console.log(rowDataPdf);

  //   // Define the document definition with the grid data
  //   const documentDefinition = {
  //     content: [
  //       {
  //         text: "My Grid Data",
  //         style: "header",
  //       },
  //       {
  //         table: {
  //           body: [
  //             columnsDefs.map((colDef) => {
  //               if (colDef.field === "resume")
  //                 return [
  //                   { text: colDef.headerName, style: "tableHeader" },
  //                   {
  //                     text: rowDataPdf.map((row) => `http://localhost:5000/${row[colDef.field].split("\\").at(2)}`),
  //                     link: colDef.field,
  //                     style: "link",
  //                   }, // Specify the link property for the column
  //                 ];
  //               else if (colDef.headerName === "Name")
  //                 return [
  //                   { text: colDef.headerName, style: "tableHeader" },
  //                   { text: rowDataPdf.map((row) => row["name"].firstName + " " + row["name"].lastName) },
  //                 ];
  //               // else if(colDef.headerName === "Email" ||
  //               // colDef.headerName === "Mobile No."
  //               // )
  //               return [
  //                 { text: colDef.headerName, style: "tableHeader" },
  //                 { text: rowDataPdf.map((row) => row[colDef.field]) },
  //               ];

  //             }),
  //           ],
  //         },
  //         layout: "lightHorizontalLines",
  //       },
  //     ],
  //     // ... other document definition options ...
  //     styles: {
  //       header: {
  //         fontSize: 18,
  //         bold: true,
  //         margin: [0, 0, 0, 10],
  //       },
  //       tableHeader: {
  //         bold: true,
  //         fontSize: 12,
  //         color: "black",
  //       },
  //       link: {
  //         color: "blue",
  //         decoration: "underline",
  //       },
  //     },
  //   };

  //   // Create the PDF document and open it in a new window or tab
  //   const pdfDocument = pdfMake.createPdf(documentDefinition);
  //   pdfDocument.download();
  // }, [gridApi]);

  const exportToCsv = (params) => {
    gridApi.exportDataAsCsv({
      fileName: `${company}_${jobRole}_applicants_list`,
      allColumns: true,
    });
  };

  const handlePlacedClick = () => {
    const studentIds = gridApi.getSelectedRows().map(student => student.id)

    const payload = {
      job: jobId,
      placedStudents: studentIds
    }
    const config = {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${adminToken}`
      }
    }
    axios.post(`${getHostName()}/api/jobs/${jobId}/placed/`, payload, config).then(res => alert("Successfull")).catch((error) => {
      console.log(error);
      if(error.response && error.response.data) {
        const msg = error.response.data.message
        alert(msg)
      }
      else {
        alert(error.message)
      }
    })
  }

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
        const { data } = await axios.get(
          `${getHostName()}/api/jobapplications/${jobId}`,
          config
        );
        const studentData = data.map((jobApplication) => {
          return {
            ...jobApplication.student,
            academicDetails: {
              ...jobApplication.student.academicDetails.at(0),
            },
          };
        });
        setRowData(studentData);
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

  const rowSelectedHandler = (event) => {
    if(event.data && event.data.isPlaced) {
      alert(`Student ${event.data.email} is already placed at ${event.data.companyPlaced}`)
    }
  }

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
            sideBar={sideBar}
            rowSelection={"multiple"}
            rowMultiSelectWithClick={true}
            onRowSelected={rowSelectedHandler}
            isRowSelectable={isRowSelectable}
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
        <Button style={{  backgroundColor:'#E9A630',border:'none'}} variant="primary" onClick={exportToCsv}>
          <span style={{ textAlign: "center" }}>Download Applicants List</span>
        </Button>
        <Button style={{ backgroundColor:'#E9A630',border:'none'}} variant="primary" onClick={handlePlacedClick}>
          <span style={{ textAlign: "center"}}>Add Placed Students</span>
        </Button>
      </div>
    </>
  );
};

export default StudentApplicationForJobGrid;
