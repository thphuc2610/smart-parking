import React, { useState, useEffect } from "react";
import TraCuuXe from "../../../admin/pages/TraCuuXe";
import { PanelSectionLayout } from "../../../../shared/components";
import { staffApi } from "../../../../infrastructure/api";

const LookupSection = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        setLoading(true);
        const res = await staffApi.getVisitorVehicles({ limit: 100 });
        if (res.data?.success) {
          setVehicles(res.data.data || []);
        }
      } catch (error) {
        console.error("Failed to fetch visitor vehicles", error);
      } finally {
        setLoading(false);
      }
    };
    fetchVehicles();
  }, []);

  return (
    <PanelSectionLayout>
      <div style={{ height: "100%", overflowX: "hidden", overflowY: "auto", background: "#f8fafc", borderRadius: "var(--radius-md)" }}>
        <TraCuuXe visitorVehicles={vehicles} loading={loading} hideTitle={true} />
      </div>
    </PanelSectionLayout>
  );
};

export default LookupSection;
