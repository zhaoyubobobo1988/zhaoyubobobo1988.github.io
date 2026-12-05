# SimCLR 的随机裁剪与亮度扰动

Ting Chen、Simon Kornblith、Mohammad Norouzi、Geoffrey Hinton（Google Research）在 ICML 2020 发表了 *A Simple Framework for Contrastive Learning of Visual Representations*。[论文页面](https://proceedings.mlr.press/v119/chen20j.html)

这张素材对应论文图 4。对照原图 (a)，图 (b) 展示随机裁剪后再缩放，图 (e) 展示包括亮度变化在内的颜色扰动。原始犬只照片由 Von.grzanka 拍摄，图注署名为 CC BY。[素材原图](./simclr-2020-image-augmentation.png) · [论文图 4（PDF 第 4 页）](https://proceedings.mlr.press/v119/chen20j/chen20j.pdf#page=4)

## 对洪水数据增强的启发

同一张照片换一种取景或亮度，就能得到一个新的图像样本。这启发我思考，在实测洪水场次有限的流域，能否用一场降雨构造多个训练样本？论文实验保留原有雨序，逐步截取前段降雨，按比例缩放雨量，再用新安江模型模拟对应的径流。[研究方法与实验结果](../works/flood-forecast.html#method)

另存的示意图展示了把雨段随机重排的设想，可以与保留雨序的方案做对照。[雨段随机重排示意图](./flood-rainfall-segmentation-shuffling-scaling.png)
