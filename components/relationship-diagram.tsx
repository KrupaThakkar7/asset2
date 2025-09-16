"use client"

import type React from "react"
import type { ReactNode } from "react"
import { BarChart3, FileText, GitMerge, List, Settings, MoreVertical, MapPin, Download, Maximize2, Eye, GitBranch, Trash2, ArrowLeft, X, Clock, Plus, GripVertical, ChevronDown, ZoomIn, ZoomOut, Move, RotateCcw, Square, Circle } from "lucide-react"
import { useState, useRef, useCallback, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerClose } from "@/components/ui/drawer"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import {
  Monitor,
  Server,
  Smartphone,
  Layers,
  Network,
  Printer,
} from "lucide-react"

interface AssetNode {
  id: string
  label: string
  type: string
  status: "active" | "restricted" | "approved" | "missing"
  position: { x: number; y: number }
  icon: ReactNode
  color: string
  level: "parent" | "root" | "child"
  category: string
  relationship?: string
}

interface AssetGroup {
  id: string
  name: string
  count: number
  icon: ReactNode
  position: { x: number; y: number }
}

interface Connection {
  from: string
  to: string
  relationship: string
  type: "solid" | "dashed"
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
    relationship: "Uses",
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
    relationship: "Connects to",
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
    relationship: "Send data to",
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
    relationship: "Depends on",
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
    relationship: "Manages",
  },
]

const assetRelationships: Record<string, string[]> = {
  "ASTETHII-6743": ["ASTE-6625", "ASTE-6621", "AST-6605", "ASTE-6610", "ASTE-6612"],
  "ASTE-6625": ["SOFT-001", "SOFT-002"],
  "ASTE-6621": [],
  "AST-6605": [],
  "ASTE-6610": [],
  "ASTE-6612": [],
  "SOFT-001": [],
  "SOFT-002": [],
}

const connections: Connection[] = [
  { from: "ASTETHII-6743", to: "ASTE-6625", relationship: "Uses", type: "solid" },
  { from: "ASTETHII-6743", to: "ASTE-6621", relationship: "Connects to", type: "solid" },
  { from: "ASTETHII-6743", to: "AST-6605", relationship: "Send data to", type: "dashed" },
  { from: "ASTETHII-6743", to: "ASTE-6610", relationship: "Depends on", type: "solid" },
  { from: "ASTETHII-6743", to: "ASTE-6612", relationship: "Manages", type: "solid" },
]

const categoryIcons: Record<string, ReactNode> = {
  Server: <Server />,
  "Linux Desktop": <Smartphone />,
  "Windows Desktop": <Monitor />,
  Software: <Layers />,
  Consumable: <Printer />,
  Network: <Network />,
  Hardware: <Server />,
}

// Dummy data for add relationship drawer
const availableAssets = [
  { id: "ASTETHII-6742", name: "Mobile Device", category: "Mobile", status: "active", type: "Hardware" },
  { id: "ASTETHII-6741", name: "Storage System", category: "Storage", status: "active", type: "Hardware" },
  { id: "ASTETHII-6740", name: "Windows Desktop", category: "Windows Desktop", status: "active", type: "Hardware" },
  { id: "ASTETHII-6739", name: "Computer System", category: "Computer", status: "active", type: "Hardware" },
  { id: "ASTETHII-6737", name: "Nutanix Prism", category: "Nutanix Prism", status: "active", type: "Software" },
  { id: "ASTETHII-6736", name: "Baseline Computer", category: "Computer", status: "active", type: "Hardware" },
  { id: "ASTETHII-6735", name: "Network Switch", category: "Network", status: "missing", type: "Network" },
  { id: "ASTETHII-6734", name: "Database Server", category: "Server", status: "active", type: "Server" },
  { id: "ASTETHII-6733", name: "Web Application", category: "Software", status: "active", type: "Software" },
  { id: "ASTETHII-6732", name: "Load Balancer", category: "Network", status: "active", type: "Network" },
]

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
  const [hoveredConnection, setHoveredConnection] = useState<string | null>(null)
  const [hoverTimeout, setHoverTimeout] = useState<NodeJS.Timeout | null>(null)
  const [draggedAsset, setDraggedAsset] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [selectedAssets, setSelectedAssets] = useState<string[]>([])
  const [searchTerm, setSearchTerm] = useState("")

  const containerRef = useRef<HTMLDivElement>(null)

  const getRelationshipAssets = (assetId: string, level: number): AssetNode[] => {
    const result: AssetNode[] = []
    const visited = new Set<string>()

    const rootAsset = allAssets.find((a) => a.id === "ASTETHII-6743")
    if (rootAsset) {
      result.push(rootAsset)
      visited.add(rootAsset.id)
    }

    const selectedAsset = allAssets.find((a) => a.id === assetId)
    if (selectedAsset && !visited.has(selectedAsset.id)) {
      result.push(selectedAsset)
      visited.add(selectedAsset.id)
    }

    const getConnectedAssets = (currentAssetId: string, currentLevel: number) => {
      if (currentLevel > level) return

      const connections = assetRelationships[currentAssetId] || []
      connections.forEach((connectedId) => {
        const connectedAsset = allAssets.find((a) => a.id === connectedId)
        if (connectedAsset && !visited.has(connectedId)) {
          result.push(connectedAsset)
          visited.add(connectedId)

          if (currentLevel < level) {
            getConnectedAssets(connectedId, currentLevel + 1)
          }
        }
      })
    }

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
    setRelationshipLevel(1)
    setViewMode("relationship")
  }

  const handleRemoveAsset = (assetId: string) => {
    const assetIndex = allAssets.findIndex((a) => a.id === assetId)
    if (assetIndex > -1) {
      allAssets.splice(assetIndex, 1)
      Object.keys(assetRelationships).forEach((key) => {
        assetRelationships[key] = assetRelationships[key].filter((id) => id !== assetId)
      })
      delete assetRelationships[assetId]
      setViewMode("overview")
    }
  }

  const handleAddRelationship = (newAssetId: string) => {
    const newAsset = availableAssets.find((a) => a.id === newAssetId)
    if (newAsset) {
      const rootAssetId = "ASTETHII-6743"
      if (!assetRelationships[rootAssetId]) {
        assetRelationships[rootAssetId] = []
      }
      assetRelationships[rootAssetId].push(newAssetId)

      const newAssetNode: AssetNode = {
        id: newAsset.id,
        label: newAsset.id,
        type: newAsset.type,
        status: newAsset.status as "active" | "restricted" | "approved" | "missing",
        position: { x: Math.random() * 400 + 200, y: Math.random() * 400 + 200 },
        icon: categoryIcons[newAsset.category] || <Monitor />,
        color: "bg-white",
        level: "child",
        category: newAsset.category,
        relationship: "Connects to",
      }
      allAssets.push(newAssetNode)

      // Add connection
      connections.push({
        from: rootAssetId,
        to: newAssetId,
        relationship: "Connects to",
        type: "solid"
      })
    }
    setShowAddRelationship(false)
  }

  const handleMouseDown = useCallback((e: React.MouseEvent, assetId: string) => {
    if (e.button !== 0) return
    
    const asset = allAssets.find(a => a.id === assetId)
    if (!asset) return

    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return

    setDraggedAsset(assetId)
    setDragOffset({
      x: e.clientX - rect.left - asset.position.x,
      y: e.clientY - rect.top - asset.position.y
    })
    e.preventDefault()
  }, [])

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!draggedAsset || !containerRef.current) return

    const rect = containerRef.current.getBoundingClientRect()
    const asset = allAssets.find(a => a.id === draggedAsset)
    if (!asset) return

    asset.position.x = Math.max(50, Math.min(e.clientX - rect.left - dragOffset.x, rect.width - 50))
    asset.position.y = Math.max(50, Math.min(e.clientY - rect.top - dragOffset.y, rect.height - 50))

    // Force re-render
    setViewMode(prev => prev)
  }, [draggedAsset, dragOffset])

  const handleMouseUp = useCallback(() => {
    setDraggedAsset(null)
    setDragOffset({ x: 0, y: 0 })
  }, [])

  const handleConnectionHover = (connectionId: string) => {
    if (hoverTimeout) {
      clearTimeout(hoverTimeout)
    }
    setHoveredConnection(connectionId)
  }

  const handleConnectionLeave = () => {
    const timeout = setTimeout(() => {
      setHoveredConnection(null)
    }, 2000) // Keep tooltip for 2 seconds
    setHoverTimeout(timeout)
  }

  useEffect(() => {
    if (draggedAsset) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
      return () => {
        document.removeEventListener("mousemove", handleMouseMove)
        document.removeEventListener("mouseup", handleMouseUp)
      }
    }
  }, [draggedAsset, handleMouseMove, handleMouseUp])

  const renderAssetNode = (node: AssetNode, isCenter = false) => {
    const IconComponent = node.icon

    return (
      <div
        key={node.id}
        className={`absolute transform -translate-x-1/2 -translate-y-1/2 ${isCenter ? "z-20" : "z-10"} cursor-move`}
        style={{ left: node.position.x, top: node.position.y }}
        onMouseDown={(e) => handleMouseDown(e, node.id)}
        onClick={() => onNodeSelect?.(node.id)}
      >
        <div
          className={`relative rounded-lg border-2 p-3 shadow-lg hover:shadow-xl transition-all ${
            isCenter ? node.color : "bg-white"
          } ${isCenter ? "border-red-500" : "border-blue-400"} ${isCenter ? "text-white" : "text-gray-800"}`}
        >
          <div className="flex flex-col items-center space-y-2 min-w-[80px]">
            {IconComponent}
            <div className="text-center">
              <div className={`text-xs font-semibold ${isCenter ? "text-white" : "text-gray-800"}`}>{node.label}</div>
              <div className={`text-xs ${isCenter ? "text-red-100" : "text-gray-600"}`}>{node.type}</div>
            </div>
          </div>

          <div className="absolute -top-2 -right-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  className="w-6 h-6 rounded-full bg-blue-500 hover:bg-blue-600 text-white p-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreVertical className="w-3 h-3" />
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

  const renderConnection = (from: AssetNode, to: AssetNode, connection: Connection) => {
    const dx = to.position.x - from.position.x
    const dy = to.position.y - from.position.y
    const length = Math.sqrt(dx * dx + dy * dy)
    const angle = Math.atan2(dy, dx) * (180 / Math.PI)
    const connectionId = `${from.id}-${to.id}`

    return (
      <div key={connectionId} className="absolute" style={{ zIndex: 1 }}>
        <div
          className={`border-t-2 ${connection.type === "dashed" ? "border-dashed" : ""} ${
            from.status === "restricted" ? "border-red-500" : "border-blue-400"
          } hover:border-blue-600 cursor-pointer transition-colors`}
          style={{
            left: from.position.x,
            top: from.position.y,
            width: length,
            transformOrigin: "0 0",
            transform: `rotate(${angle}deg)`,
          }}
          onMouseEnter={() => handleConnectionHover(connectionId)}
          onMouseLeave={handleConnectionLeave}
        />
        
        {hoveredConnection === connectionId && (
          <div
            className="absolute bg-gray-800 text-white px-2 py-1 rounded text-xs whitespace-nowrap z-50 pointer-events-none"
            style={{
              left: from.position.x + dx / 2,
              top: from.position.y + dy / 2 - 25,
              transform: "translateX(-50%)",
            }}
          >
            {connection.relationship}
          </div>
        )}
      </div>
    )
  }

  const renderGroupNode = (group: AssetGroup) => {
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
        <div className="bg-white rounded-lg border-2 border-blue-200 p-4 shadow-lg hover:shadow-xl transition-all hover:border-blue-400">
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
  }

  const renderTreeView = () => {
    const rootAsset = allAssets.find(a => a.level === "root")
    const parentAssets = allAssets.filter(a => a.level === "parent")
    const childAssets = allAssets.filter(a => a.level === "child")

    return (
      <div className="flex flex-col items-center h-full pt-20 space-y-16 relative">
        {/* Parent assets (inverse relationships) */}
        {parentAssets.length > 0 && (
          <div className="flex space-x-8">
            {parentAssets.map((asset, index) => (
              <div key={asset.id} className="relative">
                <div style={{ position: 'absolute', left: index * 200 - (parentAssets.length - 1) * 100, top: 0 }}>
                  {renderAssetNode({ ...asset, position: { x: 100, y: 100 } })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Root asset */}
        {rootAsset && (
          <div className="relative">
            {renderAssetNode({ ...rootAsset, position: { x: 100, y: 100 } }, true)}
          </div>
        )}

        {/* Child assets (direct relationships) */}
        {childAssets.length > 0 && (
          <div className="flex space-x-8">
            {childAssets.map((asset, index) => (
              <div key={asset.id} className="relative">
                <div style={{ position: 'absolute', left: index * 200 - (childAssets.length - 1) * 100, top: 0 }}>
                  {renderAssetNode({ ...asset, position: { x: 100, y: 100 } })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Connections for tree view */}
        {rootAsset && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
            {parentAssets.map((asset, index) => {
              const connection = connections.find(c => 
                (c.from === asset.id && c.to === rootAsset.id) || 
                (c.to === asset.id && c.from === rootAsset.id)
              )
              if (connection) {
                const x1 = (index * 200 - (parentAssets.length - 1) * 100) + 100
                const y1 = 150
                const x2 = 400
                const y2 = 300
                return (
                  <line
                    key={`${asset.id}-${rootAsset.id}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#3b82f6"
                    strokeWidth="2"
                    className="hover:stroke-blue-600"
                  />
                )
              }
              return null
            })}
            {childAssets.map((asset, index) => {
              const connection = connections.find(c => 
                (c.from === rootAsset.id && c.to === asset.id) || 
                (c.to === rootAsset.id && c.from === asset.id)
              )
              if (connection) {
                const x1 = 400
                const y1 = 300
                const x2 = (index * 200 - (childAssets.length - 1) * 100) + 100
                const y2 = 450
                return (
                  <line
                    key={`${rootAsset.id}-${asset.id}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#3b82f6"
                    strokeWidth="2"
                    className="hover:stroke-blue-600"
                  />
                )
              }
              return null
            })}
          </svg>
        )}
      </div>
    )
  }

  const renderListView = () => {
    const rootAsset = allAssets.find(a => a.level === "root")
    const connectedAssets = allAssets.filter(a => a.level !== "root")

    return (
      <div className="p-8 pt-20">
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Central Asset: {rootAsset?.label}</h2>
          <p className="text-gray-600">Connected assets and their relationships</p>
        </div>
        
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Asset Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Relationship</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {connectedAssets.map((asset) => (
              <TableRow key={asset.id}>
                <TableCell className="font-medium">{asset.label}</TableCell>
                <TableCell>{asset.category}</TableCell>
                <TableCell>{asset.relationship || "Connected"}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      asset.status === "active"
                        ? "default"
                        : asset.status === "approved"
                        ? "secondary"
                        : asset.status === "missing"
                        ? "destructive"
                        : "outline"
                    }
                  >
                    {asset.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleViewDetails(asset.id)}>
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleViewRelationships(asset.id)}>
                        <GitBranch className="w-4 h-4 mr-2" />
                        View Relationships
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleRemoveAsset(asset.id)}
                        className="text-red-600 focus:text-red-600"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Remove
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    )
  }

  // Main render logic
  const shouldShowGroups = viewMode === "overview" && allAssets.filter((a) => a.level !== "root").length > 6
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

  const filteredAvailableAssets = availableAssets.filter(asset =>
    asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    asset.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="relative w-full h-full bg-white overflow-hidden" ref={containerRef}>
      {/* Top Controls */}
      <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Back button for group/relationship views */}
          {(viewMode === "group" || viewMode === "relationship") && (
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
          )}

          {/* View Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                {currentView === "graph" && <BarChart3 className="w-4 h-4 mr-2" />}
                {currentView === "tree" && <GitMerge className="w-4 h-4 mr-2" />}
                {currentView === "list" && <List className="w-4 h-4 mr-2" />}
                {currentView === "graph" && "Graph View"}
                {currentView === "tree" && "Tree View"}
                {currentView === "list" && "List View"}
                <ChevronDown className="w-4 h-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onClick={() => setCurrentView("graph")}>
                <BarChart3 className="w-4 h-4 mr-2" />
                Graph View
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setCurrentView("tree")}>
                <GitMerge className="w-4 h-4 mr-2" />
                Tree View
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setCurrentView("list")}>
                <List className="w-4 h-4 mr-2" />
                List View
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Add Relationship Button */}
          <Button 
            className="bg-blue-600 hover:bg-blue-700 text-white" 
            onClick={() => setShowAddRelationship(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Relationship
          </Button>

          {/* More Actions Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>
                <MapPin className="w-4 h-4 mr-2" />
                Locate Asset
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Download className="w-4 h-4 mr-2" />
                Download
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setViewMode("relationship")}>
                <GitBranch className="w-4 h-4 mr-2" />
                View Relationship
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Maximize2 className="w-4 h-4 mr-2" />
                Expand
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Level Controls for Relationship View */}
          {viewMode === "relationship" && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  Level: {relationshipLevel}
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
          )}
        </div>
      </div>

      {/* Minimap/Zoom Panel */}
      {currentView !== "list" && (
        <div className="absolute top-20 right-4 z-30 flex flex-col gap-2 bg-white border border-gray-200 rounded-lg p-2 shadow-sm">
          <Button variant="ghost" size="sm" className="w-8 h-8 p-0" title="Select">
            <Circle className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="w-8 h-8 p-0" title="Rectangle Select">
            <Square className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="w-8 h-8 p-0" title="Zoom In">
            <ZoomIn className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="w-8 h-8 p-0" title="Zoom Out">
            <ZoomOut className="w-4 h-4" />
          </Button>
          <div className="w-8 h-16 bg-gray-100 rounded border relative">
            <div className="absolute top-2 left-1 right-1 h-2 bg-blue-200 rounded"></div>
          </div>
          <Button variant="ghost" size="sm" className="w-8 h-8 p-0" title="Pan">
            <Move className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="w-8 h-8 p-0" title="Reset">
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Main Content */}
      <div className="relative w-full h-full pt-16">
        {currentView === "list" ? (
          renderListView()
        ) : currentView === "tree" ? (
          renderTreeView()
        ) : (
          <>
            {/* Render connections for graph view */}
            {assetsToShow.map((asset) => {
              if (viewMode === "relationship" && relationshipAsset) {
                const assetConnections = assetRelationships[asset.id] || []
                return assetConnections.map((connectedId) => {
                  const connectedAsset = assetsToShow.find((a) => a.id === connectedId)
                  const connection = connections.find(c => 
                    (c.from === asset.id && c.to === connectedId) || 
                    (c.to === asset.id && c.from === connectedId)
                  )
                  if (connectedAsset && connection) {
                    return renderConnection(asset, connectedAsset, connection)
                  }
                  return null
                })
              } else if (viewMode === "group" && selectedGroup) {
                const rootAsset = allAssets.find((a) => a.level === "root")
                if (asset.level !== "root" && rootAsset) {
                  const connection = connections.find(c => 
                    (c.from === rootAsset.id && c.to === asset.id) || 
                    (c.to === rootAsset.id && c.from === asset.id)
                  )
                  if (connection) {
                    return renderConnection(rootAsset, asset, connection)
                  }
                }
              } else if (!shouldShowGroups) {
                const rootAsset = allAssets.find((a) => a.level === "root")
                if (asset.level !== "root" && rootAsset) {
                  const connection = connections.find(c => 
                    (c.from === rootAsset.id && c.to === asset.id) || 
                    (c.to === rootAsset.id && c.from === asset.id)
                  )
                  if (connection) {
                    return renderConnection(rootAsset, asset, connection)
                  }
                }
              }
              return null
            })}

            {/* Render group connections */}
            {groupsToShow.map((group) => {
              const rootAsset = allAssets.find((a) => a.level === "root")
              if (rootAsset) {
                const connection: Connection = { from: rootAsset.id, to: group.id, relationship: "Contains", type: "solid" }
                return renderConnection(rootAsset, { ...group, position: group.position } as AssetNode, connection)
              }
              return null
            })}

            {/* Render asset nodes */}
            {assetsToShow.map((asset) => renderAssetNode(asset, asset.level === "root"))}

            {/* Render group nodes */}
            {groupsToShow.map((group) => renderGroupNode(group))}
          </>
        )}
      </div>

      {/* Add Relationship Drawer */}
      <Drawer open={showAddRelationship} onOpenChange={setShowAddRelationship}>
        <DrawerContent className="h-[80vh]">
          <DrawerHeader>
            <DrawerTitle>Add Relationship To ASTETHII-6743</DrawerTitle>
            <DrawerClose />
          </DrawerHeader>
          <div className="flex-1 overflow-auto p-4">
            <div className="mb-4">
              <Input
                placeholder="Search assets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="space-y-3">
              {filteredAvailableAssets.map((asset) => (
                <div
                  key={asset.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => handleAddRelationship(asset.id)}
                >
                  <div className="flex-1">
                    <div className="font-medium">{asset.name}</div>
                    <div className="text-sm text-gray-600">{asset.category}</div>
                    <Badge variant={asset.status === "active" ? "default" : asset.status === "missing" ? "destructive" : "secondary"} className="text-xs mt-1">
                      {asset.status}
                    </Badge>
                  </div>
                  <Plus className="w-4 h-4 text-blue-600" />
                </div>
              ))}
            </div>
          </div>
        </DrawerContent>
      </Drawer>

      {/* Details Panel */}
      {showDetailsPanel && selectedAsset && (
        <div
          className="fixed top-0 right-0 h-full bg-white shadow-xl border-l border-gray-200 z-40 flex flex-col"
          style={{ width: rightPanelWidth }}
        >
          <div
            className="absolute left-0 top-0 w-1 h-full bg-gray-300 hover:bg-gray-400 cursor-col-resize flex items-center justify-center"
            onMouseDown={(e) => {
              setIsResizing(true)
              e.preventDefault()
            }}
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
                    <div className="border-l-4 border-yellow-500 pl-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium">Relationship Added</div>
                          <div className="text-sm text-gray-600">Connected to ASTE-6610</div>
                          <div className="text-sm text-gray-600">by System Admin</div>
                        </div>
                        <div className="text-sm text-gray-500">2024-01-25 09:45</div>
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