"use client";

import { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { DestinationDetailModal } from "@/components/destination-detail-modal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";

interface ClientWrapperProps {
  children: React.ReactNode;
}

export function ClientWrapper({ children }: ClientWrapperProps) {
  const [hasMounted, setHasMounted] = useState(false);
  const pathname = usePathname();

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDestination, setModalDestination] = useState<any | null>(null);
  const prevUrlRef = useRef<string | null>(null);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Listen for global open events from map/popups
  useEffect(() => {
    function handler(e: any) {
      const id = e?.detail?.id;
      if (!id) return;
      // Save previous URL so we can restore on close
      prevUrlRef.current = window.location.pathname + window.location.search;
      // Update URL to the destination path without navigating
      try {
        window.history.pushState({}, "", `/destinations/${id}`);
      } catch (err) {}

      setModalOpen(true);
      setModalDestination(null);
      // fetch destination details
      (async () => {
        try {
          const res = await fetch(`/api/destinations/${id}`);
          const json = await res.json();
          if (json && json.success && json.data) {
            setModalDestination(json.data);
          } else {
            setModalDestination(null);
          }
        } catch (err) {
          setModalDestination(null);
        }
      })();
    }

    function onPopState() {
      // If user navigates with back/forward while modal is open, close modal when URL returns to previous
      if (modalOpen && prevUrlRef.current) {
        const current = window.location.pathname + window.location.search;
        if (current !== `/destinations/${modalDestination?.id}`) {
          handleCloseModal();
        }
      }
    }

    window.addEventListener("openDestinationModal", handler as EventListener);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener(
        "openDestinationModal",
        handler as EventListener,
      );
      window.removeEventListener("popstate", onPopState);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalOpen, modalDestination]);

  const handleCloseModal = () => {
    setModalOpen(false);
    setModalDestination(null);
    // Restore previous URL if available
    try {
      if (prevUrlRef.current)
        window.history.replaceState({}, "", prevUrlRef.current);
    } catch (err) {}
    prevUrlRef.current = null;
  };

  // Check if it's an admin page
  const isAdminPage = pathname?.startsWith("/admin");

  if (!hasMounted) {
    return (
      <div className="py-24 lg:py-32 bg-foreground text-background" id="plan">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <div className="animate-pulse">
              <div className="h-12 bg-background/10 rounded mb-6 mx-auto max-w-md"></div>
              <div className="h-6 bg-background/10 rounded mb-10 mx-auto max-w-lg"></div>
              <div className="flex flex-col sm:flex-row gap-4 max-w-xl mx-auto">
                <div className="h-12 bg-background/10 rounded flex-1"></div>
                <div className="h-12 bg-secondary/10 rounded w-32"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Admin pages have their own layout, no padding needed
  if (isAdminPage) {
    return <>{children}</>;
  }

  // Regular pages need padding for the fixed navbar
  return (
    <>
      <main className="pt-16 min-h-screen">{children}</main>
      {/* Global destination modal (opened by map/popups) */}
      {modalOpen &&
        (modalDestination ? (
          <DestinationDetailModal
            destination={modalDestination}
            isOpen={modalOpen}
            onClose={handleCloseModal}
          />
        ) : (
          <Dialog open={modalOpen} onOpenChange={handleCloseModal}>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle className="sr-only">
                  Loading destination
                </DialogTitle>
              </DialogHeader>
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-cambodia-500" />
              </div>
            </DialogContent>
          </Dialog>
        ))}
    </>
  );
}
