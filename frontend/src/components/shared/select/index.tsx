import React from 'react';

type props = {
  value: string;
  options: {
    value: string | number;
    label: string;
  }[];
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
};

export default function Select({ value, options, onChange }: props) {
  return (
    <select
      className="p-2 border max-w-[150px] border-gray-300 rounded"
      value={value}
      onChange={onChange}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
