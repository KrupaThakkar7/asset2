"use client"

import type React from "react"
import type { ReactNode } from "react"
import { BarChart3, FileText, GitMerge, List, Settings } from "lucide-react"
import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Monitor,
  Server,
  Smartphone,
  Layers,
  Network,
  Printer,
  MoreHorizontal,
  Eye,
  GitBranch,
  Trash2,
  ArrowLeft,
  X,
  Clock,
  Plus,
  GripVertical,
  ChevronDown,
} from "lucide-react"

interface AssetNode {
  id: string
  label: string
  type: string
  status: "active" | "restricted" | "approved"
  position: { x: number; y: number }
  icon: ReactNode
  color: string
  level: "parent" | "root" | "child"
  category: string
}

interface AssetGroup {
  id: string
  name: string
  count: number
  icon: ReactNode
  position: { x: number; y: number }
}

const allAssets: AssetNode[] = [
  {
    id: "ASTETHII-6743",
    label: "ASTETHII-6743",
    type: "Hardware",
    status: "restricted",
    position: { x: 400, y: 300 },
    icon: <Server />,
    color: "bg-red-500",
    level: "root",
    category: "Hardware",
  },
  {
    id: "ASTE-6625",
    label: "ASTE-6625",
    type: "Software",
    status: "active",
    position: { x: 250, y: 150 },
    icon: <Layers />,
    color: "bg-white",
    level: "parent",
    category: "Software",
  },
  {
    id: "ASTE-6621",
    label: "ASTE-6621",
    type: "Asset",
    status: "approved",
    position: { x: 550, y: 150 },
    icon: <Monitor />,
    color: "bg-white",
    level: "parent",
    category: "Windows Desktop",
  },
  {
    id: "AST-6605",
    label: "AST-6605",
    type: "Network",
    status: "restricted",
    position: { x: 250, y: 450 },
    icon: <Network />,
    color: "bg-white",
    level: "child",
    category: "Network",
  },
  {
    id: "ASTE-6610",
    label: "ASTE-6610",
    type: "Server",
    status: "active",
    position: { x: 550, y: 450 },
    icon: <Server />,
    color: "bg-white",
    level: "child",
    category: "Server",
  },
  {
    id: "ASTE-6612",
    label: "ASTE-6612",
    type: "Server",
    status: "active",
    position: { x: 400, y: 150 },
    icon: <Server />,
    color: "bg-white",
    level: "child",
    category: "Server",
  },
]

const assetRelationships: Record<string, string[]> = {
  "ASTETHII-6743": ["ASTE-6625", "ASTE-6621", "AST-6605", "ASTE-6610"], // Root connections
  "ASTE-6625": ["SOFT-001", "SOFT-002"], // Level 1 from ASTE-6625
  "ASTE-6621": [], // No further connections
  "AST-6605": [], // No further connections
  "ASTE-6610": [], // No further connections
  "SOFT-001": [], // No further connections
  "SOFT-002": [], // No further connections
}

const categoryIcons: Record<string, ReactNode> = {
  Server: <Server />,
  "Linux Desktop": <Smartphone />,
  "Windows Desktop": <Monitor />,
  Software: <Layers />,
  Consumable: <Printer />,
  Network: <Network />,
  Hardware: <Server />,
}

interface RelationshipDiagramProps {
  onNodeSelect?: (nodeId: string) => void
  showAddRelationship?: boolean
  onCloseAddRelationship?: () => void
  showViewRelationship?: boolean
  onCloseViewRelationship?: () => void
}

export function RelationshipDiagram({
  onNodeSelect,
  showAddRelationship: externalShowAddRelationship,
  onCloseAddRelationship,
  showViewRelationship: externalShowViewRelationship,
  onCloseViewRelationship,
}: RelationshipDiagramProps) {
  const [currentView, setCurrentView] = useState<"tree" | "graph" | "list">("graph")
  const [viewMode, setViewMode] = useState<"overview" | "group" | "relationship">("overview")
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null)
  const [relationshipAsset, setRelationshipAsset] = useState<string | null>(null)
  const [relationshipLevel, setRelationshipLevel] = useState(1)
  const [showDetailsPanel, setShowDetailsPanel] = useState(false)
  const [selectedAsset, setSelectedAsset] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<"summary" | "details" | "linked" | "history">("summary")
  const [showAddRelationship, setShowAddRelationship] = useState(false)
  const [rightPanelWidth, setRightPanelWidth] = useState(320)
  const [isResizing, setIsResizing] = useState(false)

  const availableAssets = [
    { id: "NEW-001", name: "Windows Server 2022", status: "active" },
    { id: "NEW-002", name: "Ubuntu Desktop", status: "active" },
    { id: "NEW-003", name: "MacBook Pro", status: "active" },
    { id: "NEW-004", name: "Network Switch", status: "restricted" },
    { id: "NEW-005", name: "Printer HP", status: "active" },
  ]

  const getRelationshipAssets = (assetId: string, level: number): AssetNode[] => {
    const result: AssetNode[] = []
    const visited = new Set<string>()

    // Always include root asset
    const rootAsset = allAssets.find((a) => a.id === "ASTETHII-6743")
    if (rootAsset) {
      result.push(rootAsset)
      visited.add(rootAsset.id)
    }

    // Always include the selected asset
    const selectedAsset = allAssets.find((a) => a.id === assetId)
    if (selectedAsset && !visited.has(selectedAsset.id)) {
      result.push(selectedAsset)
      visited.add(selectedAsset.id)
    }

    // Get connected assets based on level
    const getConnectedAssets = (currentAssetId: string, currentLevel: number) => {
      if (currentLevel > level) return

      const connections = assetRelationships[currentAssetId] || []
      connections.forEach((connectedId) => {
        const connectedAsset = allAssets.find((a) => a.id === connectedId)
        if (connectedAsset && !visited.has(connectedId)) {
          result.push(connectedAsset)
          visited.add(connectedId)

          // Recursively get next level connections
          if (currentLevel < level) {
            getConnectedAssets(connectedId, currentLevel + 1)
          }
        }
      })
    }

    // Start from the selected asset
    getConnectedAssets(assetId, 1)

    return result
  }

  const groupAssetsByCategory = (assets: AssetNode[]): AssetGroup[] => {
    const groups: Record<string, AssetNode[]> = {}

    assets.forEach((asset) => {
      if (asset.level !== "root") {
        if (!groups[asset.category]) {
          groups[asset.category] = []
        }
        groups[asset.category].push(asset)
      }
    })

    return Object.entries(groups).map(([category, categoryAssets], index) => ({
      id: category,
      name: category,
      count: categoryAssets.length,
      icon: categoryIcons[category] || <Server />,
      position: {
        x: 400 + Math.cos((index * 2 * Math.PI) / Object.keys(groups).length) * 150,
        y: 300 + Math.sin((index * 2 * Math.PI) / Object.keys(groups).length) * 150,
      },
    }))
  }

  const handleViewDetails = (assetId: string) => {
    setSelectedAsset(assetId)
    setShowDetailsPanel(true)
    setActiveTab("summary")
  }

  const handleViewRelationships = (assetId: string) => {
    setRelationshipAsset(assetId)
    setRelationshipLevel(1) // Start with level 1 by default
    setViewMode("relationship")
  }

  const handleRemoveAsset = (assetId: string) => {
    const assetIndex = allAssets.findIndex((a) => a.id === assetId)
    if (assetIndex > -1) {
      allAssets.splice(assetIndex, 1)

      // Remove from relationships
      Object.keys(assetRelationships).forEach((key) => {
        assetRelationships[key] = assetRelationships[key].filter((id) => id !== assetId)
      })
      delete assetRelationships[assetId]

      // Force re-render
      setViewMode("overview")
    }
  }

  const handleAddRelationship = (newAssetId: string) => {
    const newAsset = availableAssets.find((a) => a.id === newAssetId)
    if (newAsset && relationshipAsset) {
      // Add to relationships
      if (!assetRelationships[relationshipAsset]) {
        assetRelationships[relationshipAsset] = []
      }
      assetRelationships[relationshipAsset].push(newAssetId)

      // Add to assets array (simplified)
      const newAssetNode: AssetNode = {
        id: newAsset.id,
        label: newAsset.id,
        type: "Asset",
        status: newAsset.status as "active" | "restricted" | "approved",
        position: { x: Math.random() * 400 + 200, y: Math.random() * 400 + 200 },
        icon: <Monitor />,
        color: "bg-white",
        level: "child",
        category: "Windows Desktop",
      }
      allAssets.push(newAssetNode)
    }
    setShowAddRelationship(false)
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsResizing(true)
    e.preventDefault()
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (!isResizing) return
    const newWidth = window.innerWidth - e.clientX
    setRightPanelWidth(Math.max(280, Math.min(600, newWidth)))
  }

  const handleMouseUp = () => {
    setIsResizing(false)
  }

  useState(() => {
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
      return () => {
        document.removeEventListener("mousemove", handleMouseMove)
        document.removeEventListener("mouseup", handleMouseUp)
      }
    }
  }, [isResizing])

  const renderAssetNode = (node: AssetNode, isCenter = false) => {
    const IconComponent = node.icon
    const isInactive = node.status === "restricted"

    return (
      <div
        key={node.id}
        className={`absolute transform -translate-x-1/2 -translate-y-1/2 ${isCenter ? "z-20" : "z-10"}`}
        style={{ left: node.position.x, top: node.position.y }}
      >
        <div
          className={`relative rounded-lg border-2 p-3 shadow-lg cursor-pointer hover:shadow-xl transition-all ${
            isCenter ? node.color : "bg-white"
          } ${isCenter ? "border-red-500" : "border-blue-400"} ${isCenter ? "text-white" : "text-gray-800"}`}
          onClick={() => onNodeSelect?.(node.id)}
        >
          <div className="flex flex-col items-center space-y-2 min-w-[80px]">
            {IconComponent}
            <div className="text-center">
              <div className={`text-xs font-semibold ${isCenter ? "text-white" : "text-gray-800"}`}>{node.label}</div>
              <div className={`text-xs ${isCenter ? "text-red-100" : "text-gray-600"}`}>{node.type}</div>
            </div>
          </div>

          {/* Expand button */}
          <div className="absolute -top-2 -right-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  className="w-6 h-6 rounded-full bg-blue-500 hover:bg-blue-600 text-white p-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreHorizontal className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 z-50" style={{ zIndex: 1000 }} sideOffset={5}>
                <DropdownMenuItem onClick={() => handleViewDetails(node.id)}>
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </DropdownMenuItem>
                {!isCenter && (
                  <>
                    <DropdownMenuItem onClick={() => handleViewRelationships(node.id)}>
                      <GitBranch className="w-4 h-4 mr-2" />
                      View Relationships
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleRemoveAsset(node.id)}
                      className="text-red-600 focus:text-red-600"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Remove
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    )
  }

  const renderConnection = (from: AssetNode, to: AssetNode, isInactive = false) => {
    const dx = to.position.x - from.position.x
    const dy = to.position.y - from.position.y
    const length = Math.sqrt(dx * dx + dy * dy)
    const angle = Math.atan2(dy, dx) * (180 / Math.PI)

    return (
      <div
        key={`${from.id}-${to.id}`}
        className={`absolute ${isInactive ? "border-red-500" : "border-blue-400"} border-t-2`}
        style={{
          left: from.position.x,
          top: from.position.y,
          width: length,
          transformOrigin: "0 0",
          transform: `rotate(${angle}deg)`,
          zIndex: 1,
        }}
      />
    )
  }

  if (currentView === "tree") {
    const assetsToShow =
      viewMode === "group" && selectedGroup
        ? [
            allAssets.find((asset) => asset.level === "root")!,
            ...allAssets.filter((asset) => asset.category === selectedGroup && asset.level !== "root"),
          ]
        : viewMode === "relationship" && relationshipAsset
          ? getRelationshipAssets(relationshipAsset, relationshipLevel)
          : allAssets

    return (
      <div className="relative w-full h-full bg-white overflow-hidden">
        <div className="absolute top-4 right-4 z-30">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white">
                <GitMerge className="w-4 h-4" />
                Tree View
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setCurrentView("graph")}>
                <BarChart3 className="w-4 h-4 mr-2" />
                Graph View
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setCurrentView("tree")} className="text-blue-600 bg-blue-50">
                <GitMerge className="w-4 h-4 mr-2" />
                Tree View
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setCurrentView("list")}>
                <List className="w-4 h-4 mr-2" />
                List View
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Navigation */}
        {(viewMode === "group" || viewMode === "relationship") && (
          <div className="absolute top-4 left-4 z-30">
            <Button
              className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300"
              onClick={() => {
                setViewMode("overview")
                setSelectedGroup(null)
                setRelationshipAsset(null)
              }}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Overview
            </Button>
          </div>
        )}

        {viewMode === "relationship" && (
          <div className="absolute top-16 left-4 z-30">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300">
                  Levels: {relationshipLevel}
                  <ChevronDown className="w-4 h-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {[1, 2, 3, 4].map((level) => (
                  <DropdownMenuItem key={level} onClick={() => setRelationshipLevel(level)}>
                    Level {level}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}

        {/* Tree View Canvas */}
        <div className="relative w-full h-full pt-16">
          {/* Render connections for tree view */}
          {assetsToShow.map((asset) => {
            if (viewMode === "relationship" && relationshipAsset) {
              const connections = assetRelationships[asset.id] || []
              return connections.map((connectedId) => {
                const connectedAsset = assetsToShow.find((a) => a.id === connectedId)
                if (connectedAsset) {
                  return renderConnection(asset, connectedAsset, asset.status === "restricted")
                }
                return null
              })
            } else if (viewMode === "group" && selectedGroup) {
              const rootAsset = allAssets.find((a) => a.level === "root")
              if (asset.level !== "root" && rootAsset) {
                return renderConnection(rootAsset, asset, asset.status === "restricted")
              }
            } else {
              const rootAsset = allAssets.find((a) => a.level === "root")
              if (asset.level !== "root" && rootAsset) {
                return renderConnection(rootAsset, asset, asset.status === "restricted")
              }
            }
            return null
          })}

          {/* Render asset nodes */}
          {assetsToShow.map((asset) => renderAssetNode(asset, asset.level === "root"))}
        </div>
      </div>
    )
  }

  if (currentView === "list") {
    const assetsToShow =
      viewMode === "group" && selectedGroup
        ? allAssets.filter((asset) => asset.category === selectedGroup && asset.level !== "root")
        : viewMode === "relationship" && relationshipAsset
          ? getRelationshipAssets(relationshipAsset, relationshipLevel)
          : allAssets

    return (
      <div className="relative w-full h-full bg-gray-50">
        {/* View Toggle */}
        <div className="absolute top-4 right-4 z-30">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2 bg-transparent">
                <List className="w-4 h-4" />
                List View
                <Settings className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setCurrentView("graph")}>
                <BarChart3 className="w-4 h-4 mr-2" />
                Graph View
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setCurrentView("tree")} className="text-red-600">
                <GitMerge className="w-4 h-4 mr-2" />
                Tree View
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setCurrentView("list")} className="text-red-600">
                <List className="w-4 h-4 mr-2" />
                List View
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Navigation */}
        {(viewMode === "group" || viewMode === "relationship") && (
          <div className="absolute top-4 left-4 z-30">
            <Button
              variant="outline"
              onClick={() => {
                setViewMode("overview")
                setSelectedGroup(null)
                setRelationshipAsset(null)
              }}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Overview
            </Button>
          </div>
        )}

        {/* Level Controls for Relationship View */}
        {viewMode === "relationship" && (
          <div className="absolute top-16 left-4 z-30 flex gap-2">
            {[1, 2, 3, 4].map((level) => (
              <Button
                key={level}
                variant={relationshipLevel === level ? "default" : "outline"}
                size="sm"
                onClick={() => setRelationshipLevel(level)}
              >
                Level {level}
              </Button>
            ))}
          </div>
        )}

        {/* List Content */}
        <div className="p-8 pt-20">
          <div className="space-y-4">
            {assetsToShow.map((asset) => {
              const IconComponent = asset.icon
              return (
                <Card key={asset.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg ${asset.level === "root" ? asset.color : "bg-gray-100"}`}>
                        {IconComponent}
                      </div>
                      <div>
                        <div className="font-semibold">{asset.label}</div>
                        <div className="text-sm text-gray-600">{asset.type}</div>
                        <Badge
                          variant={
                            asset.status === "active"
                              ? "default"
                              : asset.status === "approved"
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {asset.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleViewDetails(asset.id)}>
                        <Eye className="w-4 h-4 mr-1" />
                        Details
                      </Button>
                      {asset.level !== "root" && (
                        <Button size="sm" variant="outline" onClick={() => handleViewRelationships(asset.id)}>
                          <GitBranch className="w-4 h-4 mr-1" />
                          Relationships
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  // Tree and Graph views
  const shouldShowGroups = viewMode === "overview" && allAssets.filter((a) => a.level !== "root").length > 5
  const assetsToShow =
    viewMode === "group" && selectedGroup
      ? [
          allAssets.find((asset) => asset.level === "root")!,
          ...allAssets.filter((asset) => asset.category === selectedGroup && asset.level !== "root"),
        ]
      : viewMode === "relationship" && relationshipAsset
        ? getRelationshipAssets(relationshipAsset, relationshipLevel)
        : shouldShowGroups
          ? [allAssets.find((a) => a.level === "root")!]
          : allAssets

  const groupsToShow = shouldShowGroups ? groupAssetsByCategory(allAssets) : []

  return (
    <div className="relative w-full h-full bg-white overflow-hidden">
      {/* View Toggle */}
      <div className="absolute top-4 right-4 z-30">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white">
              {currentView === "tree" && <GitMerge className="w-4 h-4" />}
              {currentView === "graph" && <BarChart3 className="w-4 h-4" />}
              {currentView === "list" && <List className="w-4 h-4" />}
              {currentView === "tree" && "Tree View"}
              {currentView === "graph" && "Graph View"}
              {currentView === "list" && "List View"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => setCurrentView("graph")}
              className={currentView === "graph" ? "text-blue-600 bg-blue-50" : ""}
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Graph View
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setCurrentView("tree")}
              className={currentView === "tree" ? "text-blue-600 bg-blue-50" : ""}
            >
              <GitMerge className="w-4 h-4 mr-2" />
              Tree View
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setCurrentView("list")}
              className={currentView === "list" ? "text-blue-600 bg-blue-50" : ""}
            >
              <List className="w-4 h-4 mr-2" />
              List View
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Navigation */}
      {(viewMode === "group" || viewMode === "relationship") && (
        <div className="absolute top-4 left-4 z-30">
          <Button
            className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300"
            onClick={() => {
              setViewMode("overview")
              setSelectedGroup(null)
              setRelationshipAsset(null)
            }}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Overview
          </Button>
        </div>
      )}

      {/* Level Controls for Relationship View */}
      {viewMode === "relationship" && (
        <div className="absolute top-16 left-4 z-30 flex gap-2">
          {[1, 2, 3, 4].map((level) => (
            <Button
              key={level}
              className={
                relationshipLevel === level
                  ? "bg-blue-600 hover:bg-blue-700 text-white"
                  : "bg-white hover:bg-gray-50 text-gray-700 border border-gray-300"
              }
              size="sm"
              onClick={() => setRelationshipLevel(level)}
            >
              Level {level}
            </Button>
          ))}
        </div>
      )}

      {/* Main Canvas */}
      <div className="relative w-full h-full pt-16">
        {/* Render connections */}
        {assetsToShow.map((asset) => {
          if (viewMode === "relationship" && relationshipAsset) {
            // Show connections based on relationship level
            const connections = assetRelationships[asset.id] || []
            return connections.map((connectedId) => {
              const connectedAsset = assetsToShow.find((a) => a.id === connectedId)
              if (connectedAsset) {
                return renderConnection(asset, connectedAsset, asset.status === "restricted")
              }
              return null
            })
          } else if (viewMode === "group" && selectedGroup) {
            const rootAsset = allAssets.find((a) => a.level === "root")
            if (asset.level !== "root" && rootAsset) {
              return renderConnection(rootAsset, asset, asset.status === "restricted")
            }
          } else if (!shouldShowGroups) {
            // Regular asset connections
            const rootAsset = allAssets.find((a) => a.level === "root")
            if (asset.level !== "root" && rootAsset) {
              return renderConnection(rootAsset, asset, asset.status === "restricted")
            }
          }
          return null
        })}

        {/* Render group connections */}
        {groupsToShow.map((group) => {
          const rootAsset = allAssets.find((a) => a.level === "root")
          if (rootAsset) {
            return renderConnection(rootAsset, { ...group, position: group.position } as AssetNode)
          }
          return null
        })}

        {/* Render asset nodes */}
        {assetsToShow.map((asset) => renderAssetNode(asset, asset.level === "root"))}

        {/* Render group nodes */}
        {groupsToShow.map((group) => {
          const IconComponent = group.icon
          return (
            <div
              key={group.id}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10 cursor-pointer"
              style={{ left: group.position.x, top: group.position.y }}
              onClick={() => {
                setSelectedGroup(group.id)
                setViewMode("group")
              }}
            >
              <div className="bg-white rounded-lg border-2 border-gray-200 p-4 shadow-lg hover:shadow-xl transition-all">
                <div className="flex flex-col items-center space-y-2 min-w-[100px]">
                  {IconComponent}
                  <div className="text-center">
                    <div className="text-sm font-semibold text-gray-800">{group.name}</div>
                    <div className="text-xs text-gray-600">({group.count})</div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {/* Add Relationship Panel */}
        {externalShowAddRelationship ??
          (showAddRelationship && (
            <div
              className="fixed top-0 right-0 h-full bg-white shadow-xl border-l border-gray-200 z-40 flex flex-col"
              style={{ width: rightPanelWidth }}
            >
              <div
                className="absolute left-0 top-0 w-1 h-full bg-gray-300 hover:bg-gray-400 cursor-col-resize flex items-center justify-center"
                onMouseDown={handleMouseDown}
              >
                <GripVertical className="w-3 h-3 text-gray-500" />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-lg font-semibold">Add Relationship</h2>
                <Button variant="ghost" size="sm" onClick={onCloseAddRelationship ?? setShowAddRelationship(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-auto p-4">
                <div className="space-y-3">
                  <p className="text-sm text-gray-600 mb-4">Select an asset to add relationship with ASTETHII-6743:</p>
                  {availableAssets.map((asset) => (
                    <div
                      key={asset.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => handleAddRelationship(asset.id)}
                    >
                      <div className="flex-1">
                        <div className="font-medium">{asset.id}</div>
                        <div className="text-sm text-gray-600">{asset.name}</div>
                        <Badge variant={asset.status === "active" ? "default" : "secondary"} className="text-xs mt-1">
                          {asset.status}
                        </Badge>
                      </div>
                      <Plus className="w-4 h-4 text-blue-600" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
      </div>

      {showDetailsPanel && selectedAsset && (
        <div
          className="fixed top-0 right-0 h-full bg-white shadow-xl border-l border-gray-200 z-40 flex flex-col"
          style={{ width: rightPanelWidth }}
        >
          <div
            className="absolute left-0 top-0 w-1 h-full bg-gray-300 hover:bg-gray-400 cursor-col-resize flex items-center justify-center"
            onMouseDown={handleMouseDown}
          >
            <GripVertical className="w-3 h-3 text-gray-500" />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="text-lg font-semibold">Asset Details</h2>
            <Button variant="ghost" size="sm" onClick={() => setShowDetailsPanel(false)}>
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="border-b border-gray-200">
            <div className="flex">
              {[
                { id: "summary", label: "Summary", icon: BarChart3 },
                { id: "details", label: "Details", icon: FileText },
                { id: "linked", label: "Linked", icon: GitBranch },
                { id: "history", label: "History", icon: Clock },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? "border-blue-600 text-blue-600 bg-blue-50"
                      : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-auto">
            {activeTab === "summary" && (
              <div className="p-4 space-y-4">
                <Card className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{selectedAsset}</h3>
                  <p className="text-sm text-gray-600 mb-4">Asset Summary</p>

                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Type:</span>
                      <span className="text-sm font-medium">Asset</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Status:</span>
                      <Badge variant="secondary">approved</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">ID:</span>
                      <span className="text-sm font-medium">{selectedAsset}</span>
                    </div>
                  </div>

                  <div className="mt-6">
                    <h4 className="font-medium mb-3">Quick Stats</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gray-50 p-3 rounded-lg text-center">
                        <div className="text-lg font-semibold">3</div>
                        <div className="text-xs text-gray-600">Connections</div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg text-center">
                        <div className="text-lg font-semibold">99.9%</div>
                        <div className="text-xs text-gray-600">Uptime</div>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {activeTab === "details" && (
              <div className="p-4 space-y-4">
                <Card className="p-4">
                  <h3 className="font-semibold text-lg mb-4">Detailed Information</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Asset Name</div>
                      <div className="font-medium">{selectedAsset}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Asset Type</div>
                      <div className="font-medium">Hardware Asset</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Current Status</div>
                      <div className="font-medium text-green-600">Active</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Description</div>
                      <div className="text-sm">
                        This is a critical hardware asset with active status. It plays a crucial role in the system
                        architecture.
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Location</div>
                      <div className="font-medium">Data Center A, Rack 15</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Owner</div>
                      <div className="font-medium">IT Operations Team</div>
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {activeTab === "linked" && (
              <div className="p-4 space-y-4">
                <Card className="p-4">
                  <h3 className="font-semibold text-lg mb-2">Linked Assets</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <div className="font-medium">ASTETHII-6743</div>
                        <div className="text-sm text-gray-600">Hardware</div>
                      </div>
                      <Badge variant="destructive">restricted</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <div className="font-medium">ASTE-6625</div>
                        <div className="text-sm text-gray-600">Software</div>
                      </div>
                      <Badge variant="default">active</Badge>
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {activeTab === "history" && (
              <div className="p-4 space-y-4">
                <Card className="p-4">
                  <h3 className="font-semibold text-lg mb-2">Activity History</h3>
                  <p className="text-sm text-gray-600 mb-4">Recent changes to {selectedAsset}</p>
                  <div className="space-y-4">
                    <div className="border-l-4 border-blue-500 pl-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium">Created</div>
                          <div className="text-sm text-gray-600">Asset created</div>
                          <div className="text-sm text-gray-600">by John Doe</div>
                        </div>
                        <div className="text-sm text-gray-500">2024-01-15 10:30</div>
                      </div>
                    </div>
                    <div className="border-l-4 border-green-500 pl-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium">Modified</div>
                          <div className="text-sm text-gray-600">Status changed to active</div>
                          <div className="text-sm text-gray-600">by Jane Smith</div>
                        </div>
                        <div className="text-sm text-gray-500">2024-01-20 14:15</div>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
