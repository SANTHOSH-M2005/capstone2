"use client";

import * as React from "react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Package } from "lucide-react";
import Image from "next/image";

// Mock Data
const INVENTORY = [
  { id: "1", name: "Royal Emerald Necklace", price: 12500, stock: 5, category: "Necklace", image: "https://images.unsplash.com/photo-1599643478518-17488fbbcd75?auto=format&fit=crop&q=80" },
  { id: "2", name: "Vintage Sapphire Ring", price: 4800, stock: 2, category: "Ring", image: "https://images.unsplash.com/photo-1605100804763-ebea5507b963?auto=format&fit=crop&q=80" },
  { id: "3", name: "Diamond Tennis Bracelet", price: 8900, stock: 8, category: "Bracelet", image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80" },
];

export function InventoryTable() {
  const [inventory, setInventory] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const res = await fetch("/api/inventory");
      const data = await res.json();
      setInventory(data);
    } catch (error) {
      console.error("Failed to fetch inventory:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this item?")) return;

    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        alert("Item deleted successfully");
        fetchInventory(); // Refresh list
      } else {
        alert("Failed to delete item");
      }
    } catch (error) {
      console.error("Error deleting item:", error);
      alert("Error connecting to server");
    }
  };

  if (loading) {
    return <div className="text-center py-10">Loading inventory...</div>;
  }

  return (
    <div className="rounded-md border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">Image</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Price</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {inventory.length === 0 ? (
             <TableRow>
                <TableCell colSpan={5} className="text-center h-24">
                  No items found. Add your first item above!
                </TableCell>
             </TableRow>
          ) : (
            inventory.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">
                  <div className="relative w-12 h-12 rounded-md overflow-hidden bg-muted">
                    {item.image ? (
                        <Image src={item.image} alt={item.name || "Item"} fill className="object-cover" />
                    ) : (
                        <Package className="w-6 h-6 m-auto text-muted-foreground" />
                    )}
                  </div>
                </TableCell>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell>{item.category}</TableCell>
                <TableCell>${Number(item.price).toLocaleString()}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => alert("Edit functionality coming soon!")}>
                    <Edit className="w-4 h-4 text-blue-500" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
