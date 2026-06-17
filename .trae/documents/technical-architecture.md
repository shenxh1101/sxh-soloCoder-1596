## 1. 架构设计

本项目为纯前端单页应用，使用 localStorage 进行数据持久化存储，无需后端服务。整体采用分层架构设计。

```mermaid
graph TD
    A["视图层 (Pages/Components)"] --> B["状态管理层 (Zustand)"]
    B --> C["数据服务层 (Services)"]
    C --> D["本地存储 (localStorage)"]
    E["工具函数 (Utils)"] --> B
    E --> C
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **样式方案**：TailwindCSS@3
- **状态管理**：Zustand
- **路由管理**：react-router-dom@6
- **图标库**：lucide-react
- **Excel导出**：xlsx (SheetJS)
- **数据存储**：localStorage（本地持久化）
- **初始化工具**：vite-init

## 3. 路由定义

| 路由路径 | 页面名称 | 功能说明 |
|----------|----------|----------|
| /dashboard | 仪表板 | 数据概览、到期预警、统计图表 |
| /suppliers | 供应商列表 | 供应商列表展示、筛选、搜索 |
| /suppliers/new | 新增供应商 | 供应商信息录入表单 |
| /suppliers/:id | 供应商详情 | 供应商详情信息展示 |
| /suppliers/:id/edit | 编辑供应商 | 供应商信息编辑表单 |
| /contracts | 合同列表 | 合同列表展示、筛选、搜索 |
| /contracts/new | 新增合同 | 合同信息录入表单 |
| /contracts/:id | 合同详情 | 合同详情信息展示 |
| /contracts/:id/edit | 编辑合同 | 合同信息编辑表单 |

## 4. 数据模型

### 4.1 ER图

```mermaid
erDiagram
    SUPPLIER ||--o{ QUALIFICATION : has
    SUPPLIER ||--o{ CONTRACT : has
    SUPPLIER ||--o{ EVALUATION : has
    
    SUPPLIER {
        string id PK
        string name
        string industry
        string rating
        string contactPerson
        string phone
        string email
        string address
        string description
        date createdAt
        date updatedAt
    }
    
    QUALIFICATION {
        string id PK
        string supplierId FK
        string type
        string name
        string certificateNo
        date issueDate
        date expiryDate
        string attachment
        date createdAt
    }
    
    CONTRACT {
        string id PK
        string supplierId FK
        string name
        number amount
        date signDate
        date expiryDate
        string status
        string description
        date createdAt
        date updatedAt
    }
    
    EVALUATION {
        string id PK
        string supplierId FK
        number qualityScore
        number deliveryScore
        number cooperationScore
        string comment
        date createdAt
    }
```

### 4.2 数据类型定义

```typescript
// 供应商评级
type SupplierRating = 'A' | 'B' | 'C' | 'D';

// 资质类型
type QualificationType = 'business_license' | 'qualification_cert' | 'iso_cert' | 'other';

// 合同状态
type ContractStatus = 'active' | 'expiring' | 'expired' | 'terminated';

// 供应商
interface Supplier {
  id: string;
  name: string;
  industry: string;
  rating: SupplierRating;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

// 资质证书
interface Qualification {
  id: string;
  supplierId: string;
  type: QualificationType;
  name: string;
  certificateNo: string;
  issueDate: string;
  expiryDate: string;
  attachment: string;
  createdAt: string;
}

// 合同
interface Contract {
  id: string;
  supplierId: string;
  name: string;
  amount: number;
  signDate: string;
  expiryDate: string;
  status: ContractStatus;
  description: string;
  createdAt: string;
  updatedAt: string;
}

// 合作评价
interface Evaluation {
  id: string;
  supplierId: string;
  qualityScore: number;
  deliveryScore: number;
  cooperationScore: number;
  comment: string;
  createdAt: string;
}
```

## 5. 项目目录结构

```
src/
├── components/          # 可复用组件
│   ├── Layout/         # 布局组件（侧边栏、顶部栏）
│   ├── Supplier/       # 供应商相关组件
│   ├── Contract/       # 合同相关组件
│   ├── Dashboard/      # 仪表板组件
│   └── common/         # 通用组件（按钮、表格、模态框等）
├── pages/              # 页面组件
│   ├── Dashboard.tsx
│   ├── SupplierList.tsx
│   ├── SupplierDetail.tsx
│   ├── SupplierForm.tsx
│   ├── ContractList.tsx
│   ├── ContractDetail.tsx
│   └── ContractForm.tsx
├── store/              # Zustand 状态管理
│   ├── useSupplierStore.ts
│   ├── useContractStore.ts
│   └── useUiStore.ts
├── utils/              # 工具函数
│   ├── date.ts         # 日期处理
│   ├── export.ts       # Excel导出
│   ├── storage.ts      # 本地存储封装
│   └── id.ts           # ID生成
├── types/              # TypeScript 类型定义
│   └── index.ts
├── data/               # 初始Mock数据
│   └── mockData.ts
├── App.tsx
├── main.tsx
└── index.css
```

## 6. 核心功能实现方案

### 6.1 到期提醒计算
- 资质到期前30天进入预警状态
- 合同到期前60天进入预警状态
- 已过期的项目标记为紧急状态
- 根据剩余天数排序，最紧急的排在最前面

### 6.2 文件上传
- 使用 FileReader API 读取文件
- 转换为 Base64 字符串存储在 localStorage
- 支持图片和PDF文件预览

### 6.3 Excel导出
- 使用 xlsx 库生成 Excel 文件
- 支持供应商名录导出
- 支持合同台账导出
- 导出包含格式化的表头和数据

### 6.4 状态管理
- 使用 Zustand 管理全局状态
- 状态变更自动持久化到 localStorage
- 支持数据的增删改查操作
