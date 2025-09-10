'use client';

import React, { useState } from "react";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { Card } from "primereact/card";


interface ReportPageProps {
  hasPermission?: boolean;
}

const ReportPage: React.FC<ReportPageProps> = ({ hasPermission = false }) => {
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [date, setDate] = useState<Date | null>(null);
  const [category, setCategory] = useState<string | null>(null);

  const handleSubmit = () => {
    const reportData = {
      title,
      description,
    };
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50 p-6">
      <Card className="w-full max-w-lg shadow-lg rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-6 text-center">Create Report</h2>

        {/* Title */}
        <div className="mb-4">
          <label className="block mb-2 text-sm font-medium">Title</label>
          <InputText
            value={title}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setTitle(e.target.value)
            }
            placeholder="Enter report title"
            className="w-full"
          />
        </div>

        {/* Description (Textarea) */}
        <div className="mb-4">
          <label className="block mb-2 text-sm font-medium">Description</label>
          <InputTextarea
            value={description}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setDescription(e.target.value)
            }
            placeholder="Enter report description"
            rows={5}
            autoResize
            className="w-full"
          />
        </div>

        {/* Date */}
        <div className="mb-4">
          <label className="block mb-2 text-sm font-medium">Date</label>
          <Calendar
            value={date}
            onChange={(e) => setDate(e.value as Date)}
            showIcon
            className="w-full"
          />
        </div>

        {/* Submit Button */}
        <Button
          label="Submit Report"
          icon="pi pi-check"
          className="w-full"
          onClick={handleSubmit}
          disabled={!hasPermission}
        />
      </Card>
    </div>
  );
};

export default ReportPage;
