"use client"
import React, { useEffect, useState } from "react";
import { GoogleMap, Marker, useJsApiLoader, InfoWindow } from '@react-google-maps/api';
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useSocket } from '@/hooks/useSocket';
import { useSearchParams } from "next/navigation";
import { apiRequest, errorMessage } from "@/lib/api";
import type { MapProblem, VoteType } from "@/lib/types";


const containerStyle = {
    width: "100%",
    height: "100%",
};

function MapWithProblemsContent() {
    const [center, setCenter] = useState({ lat: -12.9714, lng: -38.5014});
    const [problems, setProblems] = useState<MapProblem[]>([]);
    const [activeMarker, setActiveMarker] = useState<string | null>(null);

    const { user } = useAuth();

    const params = useSearchParams();

    const latParam = params.get("lat");
    const lngParam = params.get("lng");

    const lat = latParam ? parseFloat(latParam) : null;
    const lng = lngParam ? parseFloat(lngParam) : null;

    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? ""
    });

    const socket = useSocket(user);

    useEffect(() => {
        if (!socket) return;

        socket.on('map-update', (problem: MapProblem) => {
            setProblems((current) =>
                current.some(({ id }) => id === problem.id) ? current : [...current, problem]);
        });
        socket.on('map-remove', ({ id }: { id: string }) => {
            setProblems((current) => current.filter((problem) => problem.id !== id));
        });

        return () => {
            socket.off('map-update');
            socket.off('map-remove');
        };
    }, [socket]);

    useEffect(() => {
        if (lat !== null && lng !== null) setCenter({ lat, lng });

        apiRequest<MapProblem[]>("/problems/map").then((data) => {
            setProblems(data);
            if ((lat === null || lng === null) && data.length > 0) {
                setCenter({ lat: data[0].latitude, lng: data[0].longitude });
            }
        }).catch((error) => toast.error(errorMessage(error)));
    }, [lat, lng]);

    const vote = async (problemId: string, type: VoteType) => {
        try {
            await apiRequest("/votes", { method: "POST", authenticated: true, body: { problemId, type } });
            if (type === "NON_EXISTENT") {
                setProblems((current) => current.map((problem) => problem.id === problemId
                    ? { ...problem, votesNotExistsCount: problem.votesNotExistsCount + 1 }
                    : problem));
            }
            toast.success("Voto registrado!");
        } catch (error) {
            toast.error(errorMessage(error));
        }
    }

    if (!isLoaded) return <p>Carregando...</p>;

    return (
        <GoogleMap
            mapContainerStyle={containerStyle}
            center={center}
            zoom={17}
        >
            {problems.map((p) => (
                <Marker 
                    key={p.id}
                    position={{ lat: p.latitude, lng: p.longitude }}
                    title={`${p.issueType.title} - ${p.description}`}
                    onMouseOver={() => setActiveMarker(p.id)}
                    onClick={() => setActiveMarker(p.id)}
                >
                {activeMarker === p.id && (
                    <InfoWindow
                        position={{ lat: p.latitude, lng: p.longitude }}
                        onCloseClick={() => setActiveMarker(null)}                    
                    >
                        <div>
                            <>
                            <p><b>{p.issueType.title}</b></p>
                            <p>{p.description}</p>
                            {p.imageUrl && (
                                <img 
                                    src={p.imageUrl} 
                                    alt={p.description}
                                    style={{ width: "100%", borderRadius: "5px"}} 
                                />
                            )}
                            { user ? (
                                <>
                                <button style={{ cursor: "pointer" }} onClick={() => vote(p.id, "CONFIRMATION")}>Problema ainda existente</button>
                                <br/>
                                <button style={{ cursor: "pointer" }} onClick={() => vote(p.id, "NON_EXISTENT")}>Problema não existente {p.votesNotExistsCount}/3</button>
                                </>
                            ) : (
                                <>
                                <p>Você deve estar logado para poder votar!</p>
                                </>
                            )}
                            </>
                        </div>
                    </InfoWindow>
                )}
                </Marker>
            ))}
        </GoogleMap>
    );
}

export default MapWithProblemsContent;