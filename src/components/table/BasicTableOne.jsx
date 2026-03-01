import React from 'react';

export default function BasicTableOne({ largestFiles, getFileName, formatKB, deleteFile }) {
  return (
    <div className="rounded-xl w-full border bg-white p-4 overflow-x-auto">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="border-b">
                            <th className="text-left text-sm font-medium py-2">File Name</th>
                            <th className="text-left text-sm font-medium py-2">Size</th>
                            {deleteFile && <th className="text-left text-sm font-medium py-2">Actions</th>}
                        </tr>
                    </thead>

                    <tbody className="divide-y">
                        {largestFiles.map((file, index) => (
                            <tr key={index} className="align-top">
                                <td className="py-3 max-w-[400px]">
                                    <p className="text-sm font-medium truncate">
                                        {getFileName(file.path)}
                                    </p>
                                    <p className="text-xs text-gray-500 truncate">
                                        {file.path}
                                    </p>
                                </td>

                                <td className="py-3 text-sm font-mono whitespace-nowrap">
                                    {formatKB(file.size)} KB
                                </td>

                               {deleteFile && <td className="py-3">
                                    <button
                                        onClick={() => deleteFile(file.path)}
                                        className="text-red-600 text-xs hover:underline"
                                    >
                                        Delete
                                    </button>
                                </td>}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

  );
}
