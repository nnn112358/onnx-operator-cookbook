# チャート式 解法と演習 ONNX 演算子大全（ONNX Operator Cookbook）

公式 ONNX 標準ドメイン（`ai.onnx`、opset 29 準拠）の全 **211 演算子**を 15 の章へ体系的に分類し、数学参考書「チャート式」の書籍組版スタイルで解説した Web リファレンスおよび PDF 書籍です。

- **Web 版（GitHub Pages）**: https://nnn112358.github.io/onnx-operator-cookbook/
- **PDF 書籍版（A4 判・全 510 ページ・しおり付き）**: [ONNX_ChartShiki_Book.pdf](ONNX_ChartShiki_Book.pdf)

## 特徴

- **公式 `ai.onnx` 全 211 演算子を完全網羅**: 四則演算や形状変換から、Attention・SwiGLU・RotaryEmbedding・4-bit 量子化（Pack / Unpack / DequantizePacked）・STFT / DFT・制御フロー（If / Loop / Scan）まで、1 演算子 1 ページの独立例題として収録しています。
- **チャート式・書籍組版構成**: 概要、赤い枠の「CHART & SOLUTION（指針）」、操作可能な方眼ノート「図解」、具体値で手順を追う「解答」、実用例と比較を文章で解説する「検討」、定義式と三本線仕様表の「基本事項」、NumPy による検算「練習」コード、赤枠の「注意」、関連例題の順に読み進められます。
- **和欧混植と見やすい書体設定**: 欧文優先の書体構成（Source Serif 4 / Inter / BIZ UDPMincho / BIZ UDPGothic / JetBrains Mono）を採用し、Web 版では青・黄・白・赤の 4 配色切替・明朝/ゴシック切替・ライト/ダーク切替・即時検索（`Ctrl+K` / `/`）に対応しています。

## 収録章構成（全 15 章・211 例題）

| 章 | 分野 | 例題数 |
|---:|---|---:|
| 第 1 章 | 数学演算（Math Operations） | 38 |
| 第 2 章 | 線形代数（Linear Algebra） | 6 |
| 第 3 章 | 論理・比較・ビット演算（Logic, Comparison & Bitwise） | 17 |
| 第 4 章 | テンソル操作・形状変換（Tensor & Shape） | 29 |
| 第 5 章 | インデックス・収集・散布（Indexing, Gather & Scatter） | 11 |
| 第 6 章 | 活性化関数（Activation Functions） | 22 |
| 第 7 章 | 集約・統計演算（Reduction Operations） | 10 |
| 第 8 章 | NN・Attention・プーリング（NN, Attention & Pooling） | 20 |
| 第 9 章 | 正規化（Normalization） | 8 |
| 第 10 章 | 量子化（Quantization） | 8 |
| 第 11 章 | 画像・空間・物体検出（Spatial, Image & Detection） | 8 |
| 第 12 章 | 信号処理・音声（Signal & Audio） | 6 |
| 第 13 章 | 乱数・損失関数（Random & Loss） | 8 |
| 第 14 章 | 制御フロー・シーケンス・Optional（Control Flow, Sequence & Optional） | 15 |
| 第 15 章 | 文字列・テキスト処理（String & Text） | 5 |

## ファイル構成

```text
.
├── README.md
├── ONNX_ChartShiki_Book.pdf     # A4 判 PDF 書籍（全 510 ページ・目次/しおり付き）
└── onnx_html/
    ├── index.html               # 表紙・まえがき・目次・奥付
    ├── <OperatorName>.html      # 各演算子の個別解説ページ（211 ファイル）
    └── assets/
        ├── style.css            # 書籍組版・チャート配色スタイル
        ├── app.js               # 目次検索・配色/書体/明暗切替
        ├── ops-index.js         # 全 211 演算子インデックスデータ
        ├── diagrams.js          # 対話図解エンジン（基本演算子）
        └── diagrams_ext.js      # 対話図解エンジン（拡張演算子）
```

## ローカルでの閲覧

リポジトリをクローンしたあと、`onnx_html/index.html` をブラウザで直接開くだけで全 211 ページと対話図解を利用できます。PDF 版は `ONNX_ChartShiki_Book.pdf` をそのまま開いてください。
