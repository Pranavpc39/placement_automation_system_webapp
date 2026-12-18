import { useRef, useState, useEffect, useMemo } from "react";
// Ag-grid imports
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import "ag-grid-enterprise";
import { NameCellRenderer } from "./cellRenderers";
import { nameValueFormatter } from "./valueFormatters";
// Npm imports
import axios from "axios";
import { useSelector } from "react-redux";
import ArrowLeft from '@mui/icons-material/ArrowCircleLeft'
import ArrowRight from '@mui/icons-material/ArrowCircleRight'

import { IconButton } from "@mui/material";
import getHostName from "../../config/getHostName";

const GuestsApprovalGrid = () => {
  const gridRef = useRef();
  const [gridApi, setGridApi] = useState();
  const [rowData, setRowData] = useState([]);
  const [sideBarVisible, setSideBarVisible] = useState(false);


  const userLogin = useSelector((state) => state.userLogin);
  const { token: adminToken } = userLogin.user;

  const columns = [
    { headerName: "Email", field: "email" },
    {
      headerName: "Name",
      field: "name",
      cellRenderer: NameCellRenderer,
      valueGetter: (params) => {
        const name = params.data.name || {};
        return `${name.firstName || ""} ${name.lastName || ""}`.trim() || "(profile not filled)";
      },
    },
    {
      headerName: "College Registration Number",
      field: "collegeRegistrationNumber",
    },
    { headerName: "Mobile No.", field: "mobileNumber" },
    { headerName: "Reverted", field: "reverted", maxWidth: 100},
    { headerName: "Feedback", field: "feedback", initialHide: true }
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
      defaultToolPanel: "Column",
      // position: "right",
    };
  }, []);

  // On component mount
  useEffect(() => {}, []);

  // Toggling sidebar
  useEffect(() => {
    if (gridApi) {
      gridApi.setSideBarVisible(sideBarVisible);
      gridApi.openToolPanel("filters");
    }
  }, [sideBarVisible]);

  const onGridReady = (params) => {
    const getGuestsData = async () => {
      try {
        const config = {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${adminToken}`,
          },
        };

        console.log(adminToken);
        const { data } = await axios.get(getHostName() + "/api/guests", config);
        
        setRowData(data);
      } catch (error) {
        alert("Error in GuestsApprovalGrid", error.message);
      }
    };

    console.log("in onGrid ready");
    setGridApi(params.api);
    getGuestsData();
  };

  useEffect(() => {
    if(gridApi) {
      const filterModel = {
        collegeRegistrationNumber: {
          filterType: 'text',
          type: "equals",
          filter: "EFGH1234"
        }
      };
      gridApi.setFilterModel(filterModel);
      gridApi.onFilterChanged();
    }
  }, [gridApi])

  const applyQuickFilter = (e) => {
    const searchText = e.target.value;
    gridApi.api.setQuickFilter(searchText);
  };

  const onFirstDataRendered = (params) => {
    console.log("Filter model working");

  }


  return (
    <div style={{ height: "100%", width: "92%", padding:'20px' ,display:'flex',justifyContent:'flex-start' }}>

      <div className="ag-theme-alpine" style={{ height: "100%",width:'100%' }}>
        <AgGridReact
          rowData={rowData}
          ref={gridRef}
          columnDefs={columns}
          defaultColDef={defColumnDefs}
          onGridReady={onGridReady}
          sideBar={sideBar}
          onFirstDataRendered={onFirstDataRendered}
        />
      </div>
      <div style={{backgroundColor:'white',borderWidth:'1px 1px 1px 0px',borderColor:'rgb(194, 194, 194)',borderStyle:'solid'}}>
      {
        (!sideBarVisible)?
        <IconButton
        onClick={() => {
          setSideBarVisible((prev) => !prev);
        }}
      >
          <ArrowLeft style={{color:'#E9A630'}}/>
      </IconButton>
      :  <IconButton
          onClick={() => {
            setSideBarVisible((prev) => !prev);
          }}
        >
        <ArrowRight style={{color:'#E9A630'}}/>
      </IconButton>
    }
        {/* <button
          onClick={() => {
            setSideBarVisible((prev) => !prev);
          }}
        >
          Toggle Sidebar
        </button> */}
      </div>
    </div>
  );
};

export default GuestsApprovalGrid;
