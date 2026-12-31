library tiloo_app.core.widgets.skeleton_loader;

import 'package:flutter/material.dart';

class SkeletonLoader extends StatelessWidget {
  final double width;
  final double height;
  final BorderRadius borderRadius;

  const SkeletonLoader({
    super.key,
    this.width = double.infinity,
    this.height = 16,
    this.borderRadius = const BorderRadius.all(Radius.circular(8)),
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: width,
      height: height,
      decoration: BoxDecoration(
        color: const Color(0xFFE7F3EE),
        borderRadius: borderRadius,
      ),
      child: const ClipRRect(
        borderRadius: BorderRadius.all(Radius.circular(8)),
        child: LinearProgressIndicator(
          value: null,
          backgroundColor: Color(0xFFC9DFD4),
          color: Color(0xFFE7F3EE),
        ),
      ),
    );
  }
}

class SkeletonProfileList extends StatelessWidget {
  final int itemCount;

  const SkeletonProfileList({super.key, this.itemCount = 3});

  @override
  Widget build(BuildContext context) {
    return ListView.builder(
      itemCount: itemCount,
      itemBuilder: (context, index) {
        return Padding(
          padding: const EdgeInsets.symmetric(vertical: 8),
          child: Row(
            children: [
              Container(
                width: 56,
                height: 56,
                decoration: BoxDecoration(
                  color: const Color(0xFFE7F3EE),
                  shape: BoxShape.circle,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    SkeletonLoader(width: 120, height: 20),
                    const SizedBox(height: 8),
                    SkeletonLoader(width: 200, height: 16),
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}
