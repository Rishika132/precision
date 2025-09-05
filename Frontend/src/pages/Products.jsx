import {Page,DataTable,Text,Modal,DropZone,Spinner,LegacyCard,LegacyStack,TextField,Badge,Card,Thumbnail, InlineGrid} from "@shopify/polaris";
import {ExportIcon, ImportIcon, NoteIcon} from "@shopify/polaris-icons";
import { useEffect, useState, useCallback, useRef } from "react";
import Papa from "papaparse";
import CustomModal from "../CustomModal";

export default function Products() {
  const [currentPage, setCurrentPage] = useState(() => {
    const savedPage = localStorage.getItem("currentPage");
    return savedPage ? parseInt(savedPage, 10) : 1;
  });

  const [originalRows, setOriginalRows] = useState([]);
  const [rows, setRows] = useState([]);
  const [activeVal, disbVal] = useState(true);
  const [loading, setLoading] = useState(true);
  const [hasNext, setHasNext] = useState(false);
  const itemsPerPage = 50;

  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [files, setFiles] = useState([]);

  const [msg, loadingMsg] = useState(" ");
  const [newFieldValue, setNewFieldValue] = useState("");

  const [modalOpens, setModalOpens] = useState(false);
  const [modalContent, setModalContent] = useState(null);
  const [modalTitles, setModalTitles] = useState("");
  const [eventTitle, setEventTitle] = useState("");

  const [products, setProducts] = useState([]);
  const [enablePagination, setEnablePagination] = useState(true);
  const [dataFetched, setDataFetched] = useState(false);

  const [disble, setDisble] = useState(true);


  // Handle DropZone file upload
  const handleDropZoneDrop = useCallback(
    (_dropFiles, acceptedFiles, _rejectedFiles) => {
      setFiles(acceptedFiles);
    },
    []
  );

  // Open modal with appropriate title
  const openModal = (title) => {
    setModalTitle(title);
    setModalOpen(true);
    setFiles([]);
  };

  // Close modal
  const handleModalClose = () => {
    setModalOpen(false);
    setFiles([]);
  };
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
  // Handle file upload (e.g., send to backend)
const handleFileUpload = async () => {
  if (files.length === 0) return;
      handleModalClose();
      loadingMsg('Don’t reload the page or switch tabs while the file import process is running...');

  const file = files[0];

  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: async (result) => {
      const allRows = result.data;
      const totalProducts = allRows.length;
      const timePerProduct = 1.1;
      const totalTimeSec = totalProducts * timePerProduct;

      const minutes = Math.floor(totalTimeSec / 60);
      const seconds = Math.ceil(totalTimeSec % 60);

      let timeMsg;
      if (minutes > 0) {
        timeMsg = `${minutes} min ${seconds} sec`;
      } else {
        timeMsg = `${seconds} sec`;
      }

      loadingMsg(
        `Don’t reload the page or switch tabs while the file import process is running. 
         Estimated time: ${timeMsg}`
      );

      setLoading(true);
      setDisble(true);

      const chunkSize = 50;

      for (let i = 0; i < allRows.length; i += chunkSize) {
        const chunk = allRows.slice(i, i + chunkSize);

        // CSV string banani (header + rows)
        const csvString = Papa.unparse(chunk);
        // Blob banake FormData me dalna
        const blob = new Blob([csvString], { type: "text/csv" });
        const formData = new FormData();
        formData.append("csv", blob);
        console.log(`Uploading batch ${i / chunkSize + 1}...`);
        await uploadBatch(formData);
        delay(1000);
      }
     setLoading(false);
     fetchData(currentPage);
     setDisble(false);
    //  handleOpen("Import File", "All batches uploaded successfully!", "Continue");
    }
  });
};

const uploadBatch = async (formData) => {
  const token = localStorage.getItem("authToken");
  try {
    const response = await fetch(
      "http://localhost:8080/api/upload-csv",
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      }
    );

    if (!response.ok) throw new Error(`Batch upload failed: ${response.status}`);
     handleOpen("Import File", "File uploaded successfully!", "Continue");
  } catch (err) {
    handleOpen("Import File", "File uploaded failed!", "Continue");
    console.error("Batch upload error:", err);
  }
};




  const handleFieldChange = (value, rowIndex, field) => {
    disbVal(false);
    setRows((prevRows) =>
      prevRows.map((row, index) =>
        index === rowIndex ? { ...row, [field]: value } : row
      )
    );
  };


    const fetchData = async (currentPage) => {
        setLoading(true);
        setDataFetched(false);
        loadingMsg("Loading Products...");
      try {
        const token = localStorage.getItem("authToken");
        if (!token) {
          throw new Error("No authentication token found. Please log in.");
        }
        const response = await fetch(
          `http://localhost:8080/api/syncpage?page=${currentPage}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error(
            "Failed to fetch inventory. Unauthorized or server error."
          );
        }
          const data = await response.json();

          const formatted = data.data.map((item) => ({
            productTitle: item.json.name || "-",                    
            sku: item.json.sku || "-",                               
            quantity: item.json.quantity || "0",                    
            price: `${item.json.price}` || "-",
            priceBreakdown: item.priceBreakdown || "0",         
          }));

        setRows(formatted);
        setOriginalRows(formatted);
        setHasNext(data.hasNext || formatted.length === itemsPerPage);
        setDataFetched(true); 
      } catch (error) {
        console.error("Failed to fetch inventory:", error);
        setDataFetched(true); 
      }finally {
         setLoading(false);
      } 
    };

  useEffect(() => {
    fetchData(currentPage);
  }, [currentPage]);

    useEffect(() => {
    localStorage.setItem("currentPage", currentPage);
  }, [currentPage]);

  // Handle save action to log changed rows
const handleNewSave = () => {
  setLoading(true);
  loadingMsg("Save Products...");

  const token = localStorage.getItem("authToken");

  if (token && newFieldValue) {
    fetch("http://localhost:8080/update/update-product", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ priceBreakdown: newFieldValue }),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Server error: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        console.log("Update success:", data);
      })
      .catch((err) => {
        console.error("Update failed:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  } else {
    setLoading(false);
  }
};


  // Save currentPage to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("currentPage", currentPage);
  }, [currentPage]);

  // Handle save action to log changed rows
  const handleSave = () => {
    setLoading(true);
    loadingMsg("Save Products...");
    const changedRows = rows
      .map((row, index) => {
        const originalRow = originalRows[index];
        if (
          originalRow &&
          (row.priceBreakdown !== originalRow.priceBreakdown)
        ) {
          return {
            productTitle: row.productTitle,
            price: row.price,
            priceBreakdown: row.priceBreakdown,
          };
        }
        return null;
      })
      .filter((row) => row !== null);


    const token = localStorage.getItem("authToken");
    if (token && changedRows.length > 0) {
      fetch(
        "http://localhost:8080/update/update-inventory",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(changedRows),
        }
      ) .then((res) => {
    if (!res.ok) {
      throw new Error(`Server error: ${res.status}`);
    }
    return res.json();
  })
  .then((data) => {
    console.log("Update success:", data);
  })
  .catch((err) => {
    console.error("Update failed:", err);
  })
  .finally(() => {
    setLoading(false);
  });

    }
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };
  // file upload
  const uploadedFiles = files.length > 0 && (
    <LegacyStack vertical>
      {files.map((file, index) => (
        <LegacyStack alignment="center" key={index}>
          <div>
            {file.name} <Text>{file.size} bytes</Text>
          </div>
        </LegacyStack>
      ))}
    </LegacyStack>
  );
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(
    currentPage * itemsPerPage,
    startItem + rows.length - 1
  );
  const itemRange = `${startItem}-${endItem}`;
  // Export CSV file
  const exportFile = async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("No authentication token found. Please log in.");
      }

      setLoading(true);
      loadingMsg('Exporting file...')

      const response = await fetch(
        "http://localhost:8080/export-sync",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to export data.");
      }

      const csvData = await response.text();
      const blob = new Blob([csvData], { type: "text/csv;charset=utf-8" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "inventory.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
    } catch (err) {
      handleOpen(
        "Export File",
        err.message || "Failed to export CSV file.",
        "Continue"
      );
      console.error("Export failed:", err);
    }finally{
     setLoading(false);
     handleOpen("Export File", "CSV file downloaded successfully!", "Continue");
    }
  };

  const handleOpen = (title, content, eventTitle) => {
    setModalTitles(title);
    setModalContent(content);
    setModalOpens(true);
    setEventTitle(eventTitle);
  };

  const closeModals = () => {
    setModalTitles("");
    setModalContent("");
    setModalOpens(false);
    setEventTitle("");
  };


  useEffect(() => {
    const fetchProducts = async () => {
     try {
      setLoading(true);
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("No authentication token found. Please log in.");
      }
        const response = await fetch(
        "http://localhost:8080/api/fetch-products",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          }
        }
      );
        const data = await response.json();
        setProducts(data.products); 
      } catch (error) {
        setLoading(false);
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      } 
    };
    fetchProducts();
  }, []);


  const [searchValue, setSearchValue] = useState('');

  const handleSearchChange = useCallback((value) => {
    const searchTerm = value.toLowerCase().trim();
    if (!searchTerm) {
    setRows([]);
    return;
  }

  const filtered = products.filter(
    (product) =>
      (product.json?.name || "").toLowerCase().includes(searchTerm)
  );
     
      const formattedFilteredProducts = filtered.map((item) => ({
        productTitle:item.json?.name ||"-",
        sku: item.json?.sku || "-",
        quantity: item.json?.quantity || "0",
        price: `$${item.json?.price}` || '-',
      }));

       setRows(formattedFilteredProducts);

  }, [products]);

  const typingTimeoutRef = useRef(null);

    const handleChange = (value) => {
      setSearchValue(value);

      if (value) {
        setEnablePagination(false);
      } else {
        fetchData(currentPage);
        setEnablePagination(true);
      }

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(() => {
        if (value) {
          handleSearchChange(value);
        }
      }, 1000);
    };

   const handleClearButtonClick = useCallback(() => {
      setSearchValue('');
      setEnablePagination(true);
      fetchData(currentPage);
   },[currentPage]);


// Table rows array
const tableRows = ( rows).map((row, index) => [
  <LegacyStack alignment="center" spacing="tight">
    <Thumbnail
      source={row.productImage || NoteIcon}
      size="small"
      alt={row.productTitle}
    />
    <Text variant="bodyMd">{row.productTitle}</Text>
  </LegacyStack>,
  row.sku,
  row.price,
   row.quantity,
  <TextField
  key={`priceBreakdown-${index}`}
  label="Price Breakdown"
  labelHidden
  type="number"
  value={row.priceBreakdown}
  onChange={(value) => handleFieldChange(value, index, "priceBreakdown")}
  autoComplete="off"
/>

]);

return (
  <>
    <Page
      fullWidth
      title="Inventory Manage"
      actionGroups={[
        {
          title: "More actions",
          actions: [
            {
              content: "Import file",
              icon: ImportIcon,
              onAction: () => openModal("Import File"),
            },
            {
              content: "Export file",
              icon: ExportIcon,
              onAction: () => exportFile(),
            },
          ],
        },
      ]}
      primaryAction={{
        content: "Save",
        onAction: handleSave,
        disabled: activeVal,
      }}
    >
      <Card>
        <InlineGrid  columns="1fr auto" gap="200">
        <div className="myclaass" style={{display:"flex" , width:"100%" , gap:20,justifyContent:"space-between" 
        }}>
        <div style={{width:"100%"}}>
              <TextField
            value={searchValue}
            onChange={(value) => handleChange(value)}
            placeholder="Search by product name or SKU"
            autoComplete="off"
            id="searchField"
            clearButton
            onClearButtonClick={handleClearButtonClick}
      
          />
        </div>
           <div style={{display:"flex",gap:15}}>
             <TextField
      value={newFieldValue}
      onChange={(value) => setNewFieldValue(value)}
      placeholder="Price Breakdown"
      autoComplete="off"
    />
    <button
      style={{
        backgroundColor: "black",
        color: "white",
        border: "none",
        borderRadius: "6px",
        padding: "8px 16px",
        cursor: "pointer",
        
      }}
      onClick={handleNewSave}
    >
      Save
    </button>

           </div>
        </div>
        </InlineGrid>
      </Card>
        </Page>
 
 <Page fullWidth>
        <LegacyCard>
          {loading  ? (
            <>
              <div style={{ textAlign: "center", padding: "1rem" }}>
                <Spinner accessibilityLabel="Loading inventory" size="large" />
              </div>
              <div style={{ textAlign: "center", padding: "1rem" }}>
                <Text>{msg}</Text>
              </div>
            </>
          ) : (!loading && dataFetched && tableRows.length === 0) ? (
          <div className="error-badge" style={{textAlign:"center"}}>
              <Card>
                  <Badge progress="incomplete" tone="attention">
                    No Products Found.
                  </Badge>
              </Card>
          </div>
          ) :(
      <DataTable
        columnContentTypes={["text", "text", "text", "numeric", "numeric"]}
        headings={[
          <Text
            key="product-title"
            variant="headingMd"
            fontWeight="bold"
            as="h6"
          >
            Product Titles
          </Text>,
          <Text key="sku" variant="headingMd" fontWeight="bold" as="h6">
            SKU
          </Text>,
          <Text key="price" variant="headingMd" fontWeight="bold" as="h6">
            Price
          </Text>,
          <Text key="quantity" variant="headingMd" fontWeight="bold" as="h6">
            Quantity
          </Text>,
           <Text key="priceBreakdown " variant="headingMd" fontWeight="bold" as="h6">
            Price Breakdown
          </Text>,
        ]}
        verticalAlign="middle"
        hideScrollIndicator="true"
        truncate="false"
        rows={tableRows}
        pagination={
          enablePagination
            ? {
                hasNext: hasNext,
                label: tableRows.length >= 50 ? itemRange : "",
                hasPrevious: currentPage > 1,
                onNext: () => setCurrentPage(currentPage + 1),
                onPrevious: () => setCurrentPage(currentPage - 1),
              }: ''}
      />
       )}
        </LegacyCard>
      </Page>

      <Modal
        open={modalOpen}
        onClose={handleModalClose}
        title={modalTitle}
        primaryAction={{
          content: "Upload",
          onAction: handleFileUpload,
          disabled: files.length === 0,
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: handleModalClose,
          },
        ]}
      >
        <Modal.Section>
          <LegacyStack vertical>
            <DropZone
              accept=".csv"
              onDrop={handleDropZoneDrop}
              allowMultiple={false}
            >
              <DropZone.FileUpload />
            </DropZone>
            {uploadedFiles}
          </LegacyStack>
        </Modal.Section>
      </Modal>
      <CustomModal
        open={modalOpens}
        onClose={() => closeModals()}
        title={modalTitles}
        buttonText={eventTitle}
      >
        {modalContent}
      </CustomModal>
  </>
);
} 

// import { useEffect, useState } from "react";

// export default function Products() {
//   const [currentPage, setCurrentPage] = useState(() => {
//     const savedPage = localStorage.getItem("currentPage");
//     return savedPage ? parseInt(savedPage, 10) : 1;
//   });
// console.log(currentPage,"currentPage")
//   const [data, setData] = useState([]);

//   // Fetch current page ka data
//   useEffect(() => {
//     async function fetchData() {
//       try {
//         const res = await fetch(`http://localhost:8080/api/syncpage?page=${currentPage}`);
        
//         const json = await res?.json();
//         console.log(json,"res")
//         setData(json);
//       } catch (err) {
//         console.error("Error fetching data:", err);
//       }
//     }
//     fetchData();
//     localStorage.setItem("currentPage", currentPage);
//   }, [currentPage]);

//   return (
//     <div>
//       <h2>Current Page: {currentPage}</h2>
//       <button onClick={() => setCurrentPage((p) => p - 1)} disabled={currentPage === 1}>
//         Prev
//       </button>
//       <button onClick={() => setCurrentPage((p) => p + 1)}>Next</button>

//       <ul>
//         {data?.data?.map((item, i) => (
//           <li key={i}>{item.title} - {item.sku}</li>
//         ))}
//       </ul>
//     </div>
//   );
// }

