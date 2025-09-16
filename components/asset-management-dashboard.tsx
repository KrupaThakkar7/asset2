"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Monitor,
  Network,
  FileText,
  Settings,
  Users,
  BarChart3,
  User,
  Home,
  Building,
  Wrench,
  Calendar,
  HelpCircle,
  ChevronDown,
  Maximize2,
  Download,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Move,
  Square,
  Circle,
  Plus,
  GitBranch,
} from "lucide-react"
import { RelationshipDiagram } from "@/components/relationship-diagram"

const sidebarItems = [
  { icon: Home, active: false },
  { icon: Monitor, active: true },
  { icon: Users, active: false },
  { icon: Building, active: false },
  { icon: Network, active: false },
  { icon: Wrench, active: false },
  { icon: BarChart3, active: false },
  { icon: Calendar, active: false },
  { icon: FileText, active: false },
  { icon: Settings, active: false },
  { icon: HelpCircle, active: false },
]

const tabs = [
  "Properties",
  "Hardware",
  "Baseline",
  "Software",
  "Users",
  "Relationships",
  "Linked Events (2)",
  "History",
  "Notes",
  "Financials",
  "Geolocation",
]

export function AssetManagementDashboard() {
  const [activeTab, setActiveTab] = useState("Relationships")
  const [showAddRelationship, setShowAddRelationship] = useState(false)
  const [showViewRelationship, setShowViewRelationship] = useState(false)

  return (
    <div className="flex h-screen bg-gray-50">
      <div className="w-12 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-2 border-b border-gray-200">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
            <span className="text-white font-bold text-xs">M</span>
          </div>
        </div>

        <nav className="flex-1 py-2">
          {sidebarItems.map((item, index) => (
            <button
              key={index}
              className={`w-full p-2 flex items-center justify-center hover:bg-gray-100 ${
                item.active ? "bg-blue-50 border-r-2 border-blue-600" : ""
              }`}
            >
              <item.icon className={`w-5 h-5 ${item.active ? "text-blue-600" : "text-gray-600"}`} />
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <header className="h-12 bg-white border-b border-gray-200 flex items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-black font-bold">mota</span>
              <span className="text-blue-600 font-bold">data</span>
            </div>
            <div className="text-gray-400">|</div>
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <span>Assets</span>
              <span>/</span>
              <span className="text-blue-600">ASTETHII-6743</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 text-xs">A</span>
              </div>
              <div className="w-6 h-6 bg-gray-100 rounded-full"></div>
              <div className="w-6 h-6 bg-gray-100 rounded-full"></div>
              <div className="w-6 h-6 bg-gray-100 rounded-full"></div>
              <div className="w-6 h-6 bg-gray-100 rounded-full"></div>
              <div className="w-6 h-6 bg-gray-100 rounded-full"></div>
              <div className="w-6 h-6 bg-gray-100 rounded-full"></div>
            </div>
            <Button variant="ghost" size="sm">
              <User className="w-4 h-4" />
            </Button>
          </div>
        </header>

        <div className="bg-white px-4 py-2 border-b border-gray-200">
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Monitor className="w-4 h-4 text-blue-600" />
              <span className="font-medium">ASTETHII-6743</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Fri, Jul 25, 2025 03:19 PM (2 months ago)</span>
            </div>
            <Badge className="bg-green-100 text-green-800 border-green-200">Approve Pre Approved</Badge>
          </div>
        </div>

        <div className="bg-white px-4 py-3 border-b border-gray-200">
          <div className="grid grid-cols-4 gap-8 text-sm">
            <div>
              <div className="text-gray-500 mb-1">Asset Type</div>
              <div className="flex items-center gap-2">
                <Monitor className="w-4 h-4 text-blue-600" />
                <span>Windows Desktop</span>
              </div>
            </div>
            <div>
              <div className="text-gray-500 mb-1">Status</div>
              <Badge className="bg-blue-100 text-blue-800 border-blue-200">Restricted</Badge>
            </div>
            <div>
              <div className="text-gray-500 mb-1">Impact</div>
              <Badge className="bg-blue-100 text-blue-800 border-blue-200">Low</Badge>
            </div>
            <div>
              <div className="text-gray-500 mb-1">Managed By Group</div>
              <span className="text-gray-500">Unassigned</span>
            </div>
          </div>
        </div>

        <div className="bg-white border-b border-gray-200">
          <div className="flex px-4">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-600 hover:text-gray-900"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 relative bg-white">
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => setShowAddRelationship(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Relationship
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => setShowViewRelationship(true)}>
              <GitBranch className="w-4 h-4 mr-2" />
              View Relationship
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">Tree View</Button>
          </div>

          <div className="absolute top-4 right-20 z-10 flex items-center gap-2">
            <Button className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300">
              <Download className="w-4 h-4 mr-2" />
              Download
              <ChevronDown className="w-4 h-4 ml-2" />
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Maximize2 className="w-4 h-4" />
            </Button>
          </div>

          <div className="absolute top-20 right-4 z-10 flex flex-col gap-2 bg-white border border-gray-200 rounded-lg p-2 shadow-sm">
            <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
              <Circle className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
              <Square className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
              <ZoomIn className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
              <ZoomOut className="w-4 h-4" />
            </Button>
            <div className="w-8 h-16 bg-gray-100 rounded border"></div>
            <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
              <Move className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>

          {/* Content */}
          <div className="h-full p-4">
            {activeTab === "Relationships" && (
              <div className="h-full">
                <RelationshipDiagram
                  showAddRelationship={showAddRelationship}
                  onCloseAddRelationship={() => setShowAddRelationship(false)}
                  showViewRelationship={showViewRelationship}
                  onCloseViewRelationship={() => setShowViewRelationship(false)}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
