import React, { useEffect, useState, useCallback, useMemo } from "react";
import type { TableColumn } from "react-data-table-component";
import DataTable from "react-data-table-component";
import "bootstrap/dist/css/bootstrap.min.css";
import { Button, ButtonGroup, ButtonToolbar } from "react-bootstrap";

interface Artwork {
  id: number;
  title: string;
  place_of_origin: string;
  inscriptions: string;
  date_start: number;
  date_end: number;
}

interface RawArtwork {
  id: number;
  title: string;
  place_of_origin?: string;
  inscriptions?: string;
  date_start?: number;
  date_end?: number;
}

interface ApiResponse {
  data: RawArtwork[];
  pagination: { total: number };
}

const App: React.FC = () => {
  const [data, setData] = useState<Artwork[]>([]);
  const [page, setPage] = useState(1);
  const [totalRows, setTotalRows] = useState(0);
  const [pending, setPending] = useState(true);
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null); 

  
  const fetchData = useCallback(async (pageNumber: number) => {
    setPending(true);
    try {
      const res = await fetch(`https://api.artic.edu/api/v1/artworks?page=${pageNumber}`);
      const json: ApiResponse = await res.json();

      const artworks: Artwork[] = json.data.map((item) => ({
        id: item.id,
        title: item.title,
        place_of_origin: item.place_of_origin || "Unknown",
        inscriptions: item.inscriptions || "",
        date_start: item.date_start || 0,
        date_end: item.date_end || 0,
      }));

      setData(artworks);
      setTotalRows(json.pagination.total);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setPending(false);
    }
  }, []);

  useEffect(() => {
    fetchData(page);
  }, [fetchData, page]);

  
  const handlePageChange = useCallback((pageNumber: number) => {
    setPage(pageNumber);
  }, []);

  
  const handleSelectedRowsChange = useCallback(
    (state: { selectedRows: Artwork[] }) => {
      if (state.selectedRows.length > 0) {
        setSelectedRowId(state.selectedRows[0].id); 
      } else {
        setSelectedRowId(null); 
      }
    },
    []
  );

  
  const columns: TableColumn<Artwork>[] = useMemo(
    () => [
      { name: "ID", selector: (row) => row.id, sortable: true },
      { name: "Title", selector: (row) => row.title, sortable: true },
      { name: "Place of Origin", selector: (row) => row.place_of_origin, sortable: true },
      { name: "Inscriptions", selector: (row) => row.inscriptions, sortable: true },
      { name: "Date Start", selector: (row) => row.date_start, sortable: true },
      { name: "Date End", selector: (row) => row.date_end, sortable: true },
    ],
    []
  );

  return (
    <div>
      <h1 style={{ textAlign: "center" }}>Artwork</h1>

      <DataTable
        title="Artworks"
        columns={columns}
        data={data}
        progressPending={pending}
        selectableRows
        selectableRowSelected={(row) => selectedRowId === row.id} 
        onSelectedRowsChange={handleSelectedRowsChange}
        pagination
        paginationServer
        paginationTotalRows={totalRows}
        onChangePage={handlePageChange}
      />

      
      <ButtonToolbar aria-label="Toolbar with button groups" className="mt-3">
        <ButtonGroup className="me-2">
          {[1, 2, 3, 4].map((num) => (
            <Button key={num} variant="primary" onClick={() => setPage(num)}>
              {num}
            </Button>
          ))}
        </ButtonGroup>
      </ButtonToolbar>
    </div>
  );
};

export default App;


